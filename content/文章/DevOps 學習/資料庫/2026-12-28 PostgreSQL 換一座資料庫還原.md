---
title: PostgreSQL 換一座資料庫還原
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 演練整台主機壞掉的情況：另外備份帳號，開一座全新的資料庫，先還原帳號、再還原資料，最後用應用程式帳號連進去核對筆數。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 5-2。上一篇是在**原本的資料庫**還原，帳號都還在。這一篇演練更糟的情況：**整台主機壞掉，只剩備份檔**，換一座全新的資料庫能不能救回來。

```mermaid
flowchart LR
  subgraph 原本的資料庫
    A["帳號"]
    B["reviews 資料庫"]
  end
  A -->|pg_dumpall| C["globals.sql"]
  B -->|pg_dump| D["reviews.dump"]
  C -->|"① 先還原帳號"| E["全新的資料庫"]
  D -->|"② 再還原資料"| E
  E --> F["③ ANALYZE"] --> G["④ 用 cxcxc_app<br/>連進去核對"]
```

## 為什麼一份備份不夠

帳號屬於**整座資料庫伺服器**，不屬於某一個資料庫，所以 `pg_dump` 不會備份帳號。

| 檔案 | 用什麼做的 | 裡面有什麼 |
| --- | --- | --- |
| `reviews.dump` | `pg_dump` | 表、資料、索引，還有「`cxcxc_app` 可以做什麼」的權限 |
| `globals.sql` | `pg_dumpall --globals-only` | 帳號本身和密碼雜湊 |

權限在第一份，帳號在第二份。**兩份都要有，應用程式才連得進去。**

## 1. 另外備份帳號

```bash
docker compose exec cxcxc-db pg_dumpall -U postgres --globals-only \
  -f /backup/globals.sql
grep ROLE backup/globals.sql | cut -c1-60
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `pg_dumpall` | 匯出**整座伺服器**的東西，`pg_dump` 只匯出一個資料庫 |
| `--globals-only` | 只要帳號這類全伺服器共用的，不要資料 |
| `grep ROLE 檔案` | 只顯示有 `ROLE` 這個字的行 |
| 中間的直線（pipe） | 把左邊的結果交給右邊的指令處理 |

我的結果裡 `cxcxc_app` 和 `postgres` 兩個帳號都在。

`cut -c1-60` 是每行只顯示前 60 個字，這樣後面的密碼雜湊就不會印在畫面上。

> [!warning] 這兩個檔案要放對地方
> - `globals.sql` 裡有**密碼雜湊**（由密碼算出來的一串字），不能進 Git。範本的 `.gitignore` 已經排除 `backup` 資料夾。
> - 備份和資料庫放在同一台，主機壞了會一起不見。正式環境要**另存一份在別台**。

## 2. 開一座全新的資料庫

**為什麼要做：**在原本的資料庫上測，會用到本來就有的東西，測不出備份少了什麼。

在 `compose.yaml` 最下面的 `volumes:` 上方加上：

```yaml
  cxcxc-db-restore:
    container_name: cxcxc-db-restore
    image: postgres:18.7
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - ./backup:/backup:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 3s
      retries: 10
```

它**沒有掛原本的資料卷** `db-data`，只掛了備份資料夾，而且是唯讀（`:ro`），所以是一座真正空的資料庫。

```bash
docker compose up -d --wait
docker compose exec cxcxc-db-restore psql -U postgres -c "\l" | cut -c1-50
```

`--wait` 會等到所有容器都 healthy 才結束，不然下一行太早跑會連不上。`\l` 是列出所有資料庫，我的結果只有系統內建的 `postgres`、`template0`、`template1`，還沒有 `reviews`。

## 3. 先還原帳號，再還原資料

**順序不能反。**資料備份裡有給 `cxcxc_app` 的權限，如果帳號還不存在，會出現 `role "cxcxc_app" does not exist`。

先還原帳號：

```bash
docker compose exec cxcxc-db-restore psql -U postgres -q -f /backup/globals.sql
```

`globals.sql` 裡面就是建立帳號的 SQL（`CREATE ROLE`、`ALTER ROLE`），用 `psql -f` 照著執行一遍，帳號就建回來了。`-q` 是少顯示一些訊息。

會看到一個錯誤，這是**正常的**：

```
ERROR:  role "postgres" already exists
```

新資料庫本來就有 `postgres` 這個帳號，不用再建一次，其他帳號會照常建立。

再還原資料，最後一樣要跑 `ANALYZE`：

```bash
docker compose exec cxcxc-db-restore pg_restore -U postgres -C -d postgres \
  /backup/reviews.dump
docker compose exec cxcxc-db-restore psql -U postgres -d reviews -c "ANALYZE reviews;"
```

`pg_restore` 把資料放回來，`ANALYZE` 讓資料庫重新統計這張表，之後查詢才會選對方法，[[2026-12-28 PostgreSQL 備份與還原|上一篇]]有說明。

和上一篇的指令差在 `-C -d postgres`：

| | 上一篇（原本的資料庫） | 這一篇（全新的資料庫） |
| --- | --- | --- |
| `reviews` 資料庫 | 還在，只是表被刪 | 不存在 |
| 參數 | `-d reviews` | `-C -d postgres` |
| 意思 | 直接連進 `reviews` 還原 | 先連進 `postgres`，用 `-C` 建立 `reviews`，再還原進去 |

## 4. 用應用程式帳號連進去核對

**為什麼要做：**用管理帳號查得到，不代表應用程式查得到。

```bash
docker compose exec -e PGPASSWORD=應用程式帳號的密碼 cxcxc-db \
  psql -h cxcxc-db-restore -U cxcxc_app -d reviews \
  -c "SELECT current_user, count(*) FROM reviews;"
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `-e PGPASSWORD=...` | 把密碼放進環境變數，`psql` 會自己去讀，不用手動輸入 |
| `-h cxcxc-db-restore` | 要連到哪一台主機 |
| `-U cxcxc_app` | 用應用程式帳號登入 |
| `current_user` | 顯示現在是哪個帳號，確認沒有用錯 |

這是從原本的容器走網路連到新資料庫（`-h cxcxc-db-restore`），和應用程式連線的方式一樣。我的結果：

```
 current_user |  count
--------------+---------
 cxcxc_app    | 1000006
```

一次確認了三件事：帳號能登入、權限有回來、筆數和備份時一致。

> [!warning] 密碼不要直接寫在指令裡
> 會留在指令紀錄中，這裡是練習環境才這樣做。

## 5. 演練完收掉

順序是**先刪容器，再改設定檔**：

```bash
docker compose rm -sfv cxcxc-db-restore
```

`rm` 是刪除容器：`-s` 先停止、`-f` 不再詢問、`-v` 連它用的匿名資料卷一起刪。原本資料庫的 `db-data` 是具名資料卷，不會被刪到。

看到 `Removed` 之後，再把 `compose.yaml` 裡 `cxcxc-db-restore` 那一整段刪掉。

反過來的話，compose 已經不認識這個名字，會出現 `no such service: cxcxc-db-restore`，容器就留著沒刪掉。

## 重點整理

- `pg_dump` 備份一個資料庫，**帳號要另外用 `pg_dumpall --globals-only` 備份**。
- 還原順序：**帳號 → 資料 → `ANALYZE` → 用應用程式帳號核對**。
- 要在全新的資料庫上演練，才測得出備份少了什麼。
- 備份要另存一份在別台，帳號備份不能進 Git。

下一個單元是 6-1：使用者說系統很慢，找出是誰擋住了誰。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 備份與還原|上一篇：備份與還原]]
- [[2026-12-28 PostgreSQL 應用程式帳號與權限|應用程式帳號與權限]]：`cxcxc_app` 有哪些權限
