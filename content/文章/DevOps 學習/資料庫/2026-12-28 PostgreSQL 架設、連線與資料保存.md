---
title: PostgreSQL 架設、連線與資料保存
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
  - Docker
description: 用 docker compose 架一座 PostgreSQL：密碼放 .env、資料存在資料卷、用 pgAdmin 從另一個容器連線，再建表、改資料、用交易反悔，最後把容器刪掉確認資料還在。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 1-1 到 3-1，在 Codespaces 實作。情境是網站要開始收學員評論，需要一座資料庫。我的角色是**系統工程師**：把資料庫架起來、交給開發團隊用，並確保資料不會不見。

## 整體架構

```mermaid
flowchart LR
  ENV[".env<br/>資料庫密碼"] -.-> DB
  subgraph NET["compose 網路 cxcxc_default"]
    PG["cxcxc-pgadmin<br/>網頁操作介面"] -- "cxcxc-db:5432" --> DB["cxcxc-db<br/>PostgreSQL 18.7"]
  end
  ME["瀏覽器"] -- "8080" --> PG
  DB --> VOL[("db-data 資料卷<br/>在容器外面")]
```

| 元件 | 做什麼 |
| --- | --- |
| cxcxc-db | 資料庫本體 |
| db-data | 資料卷，真正存資料的地方，容器刪掉也不受影響 |
| .env | 放密碼，不寫進設定檔，也不 commit |
| cxcxc-pgadmin | 用瀏覽器看資料表、下 SQL |

## 課堂白板：三個步驟

老師把這門課的開頭拆成三步：**① 搭建 → ② 連線 → ③ SQL 語法**，剛好對應下面的 1-1、2-1、3-1。圖是我照白板重畫的。

### ① 搭建：資料要放在容器外面

```mermaid
flowchart LR
  subgraph BAD["沒有 volume"]
    C1["容器<br/>程式＋資料"] -- "容器刪掉" --> X1["資料一起消失"]
  end
  subgraph GOOD["有 volume"]
    C2["舊容器<br/>已刪掉"] -.-> V[("volume<br/>硬碟上的資料")]
    C3["新容器"] -- "掛上同一個 volume" --> V
  end
```

容器本來就是可以隨時丟掉重建的，所以要留的資料不能放在裡面。把資料移到 volume，換一個新容器掛上去就能接著用。

### ② 連線：客戶端和伺服器端

```mermaid
flowchart LR
  P["客戶端<br/>pgAdmin"] -- "5432 port" --> S
  P -. "depends_on<br/>等它好了才啟動" .-> S
  subgraph S["伺服器端：PostgreSQL"]
    subgraph D1["資料庫 reviews"]
      T1["資料表"]
      T2["資料表"]
    end
    subgraph D2["另一個資料庫"]
      T3["資料表"]
    end
  end
```

- **pgAdmin 只是客戶端**，資料不在它那裡。換成別的工具或應用程式，連的都是同一座伺服器。
- 一座 PostgreSQL 伺服器裡可以有**很多個資料庫**，每個資料庫裡有很多張表，表和表之間可以互相關聯。
- 白板上把 Database 和 schema 寫在一起。在 PostgreSQL 裡其實多一層：**伺服器 → 資料庫 → schema → 資料表**，schema 像資料庫裡的資料夾，沒指定就放在 `public`。

### ③ SQL 語法：CRUD

| 白板順序 | 要做的事 | 語法 | CRUD |
| --- | --- | --- | --- |
| 1 | 建表 | `CREATE TABLE` | 先有表才能放資料 |
| 2 | 插入資料 | `INSERT` | **C**reate |
| 3 | 查詢資料 | `SELECT` | **R**ead |
| 4 | 更新資料 | `UPDATE` | **U**pdate |
| 5 | 刪除資料 | `DELETE` | **D**elete |

刪除前先用 `BEGIN` 開始，再決定要不要真的刪：

```mermaid
flowchart LR
  B["BEGIN"] --> D["DELETE"] --> Q{"結果對嗎？"}
  Q -- "確認" --> C["COMMIT<br/>真的生效"]
  Q -- "取消" --> R["ROLLBACK<br/>回到原本"]
```

## 1-1 把資料庫開起來

### 密碼放 .env

**為什麼要做：**`compose.yaml` 會進 Git，密碼寫在裡面，看得到 repo 的人就看得到密碼。

在 `compose.yaml` 同一層新增 `.env`：

```bash
POSTGRES_PASSWORD=自己設的密碼
```

再用 `git status --short` 檢查，**沒有任何輸出**才對，代表 `.gitignore` 有擋住。如果出現 `?? .env`，就是沒擋到。

### 在 compose 加上資料庫

```yaml
name: cxcxc
services:
  cxcxc-db:
    container_name: cxcxc-db
    image: postgres:18.7                          # 固定版本
    environment:
      POSTGRES_DB: reviews                        # 第一次啟動時建好的資料庫
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}     # 從 .env 讀
    volumes:
      - db-data:/var/lib/postgresql               # 資料存在資料卷
      - ./seed:/seed:ro
      - ./bench:/bench:ro
      - ./backup:/backup
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d reviews"]
      interval: 5s
      timeout: 3s
      retries: 10
volumes:
  db-data:
```

| 設定 | 沒做會怎樣 |
| --- | --- |
| 固定 `18.7` | 下次重建可能換成別的版本 |
| `db-data` 資料卷 | 容器一刪，資料就沒了 |
| `healthcheck` | 只知道程式有跑，不知道能不能連 |

### 啟動，等到 healthy

```bash
docker compose up -d
docker compose ps
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `docker compose up -d` | 照 `compose.yaml` 建立並啟動容器。`-d` 是放到背景跑，終端機可以繼續用 |
| `docker compose ps` | 列出容器現在的狀態 |
| `pg_isready` | 寫在上面 `healthcheck` 裡，問資料庫「準備好接受連線了嗎」。每 5 秒問一次，通過就是 `healthy` |

```
NAME       IMAGE           SERVICE    STATUS                    PORTS
cxcxc-db   postgres:18.7   cxcxc-db   Up 44 seconds (healthy)   5432/tcp
```

剛啟動會先顯示 `health: starting`，等幾秒再看一次，變成 `healthy` 才算完成。

## 2-1 交出連得上的連線資訊

### 加上 pgAdmin

**為什麼要做：**在資料庫的容器裡面自己連自己，證明不了別人連得到。pgAdmin 在**另一個容器**，要走網路才連得進去，和應用程式的情況一樣。

加在 `compose.yaml` 最下面那段 `volumes:` 的**上方**：

```yaml
  cxcxc-pgadmin:
    container_name: cxcxc-pgadmin
    image: dpage/pgadmin4:9.20
    environment:
      PGADMIN_DEFAULT_EMAIL: 填一個信箱               # 映像檔規定要填，免登入時用不到
      PGADMIN_DEFAULT_PASSWORD: not-used
      PGADMIN_CONFIG_SERVER_MODE: "False"             # 免登入
      PGADMIN_CONFIG_MASTER_PASSWORD_REQUIRED: "False"
      PGADMIN_CONFIG_PROXY_X_HOST_COUNT: "1"          # 給 Codespaces 用，少了畫面會空白
    ports:
      - "8080:80"
    depends_on:
      cxcxc-db:
        condition: service_healthy                    # 等資料庫 healthy 才啟動
```

> [!warning] 免登入只適合自己練習
> `SERVER_MODE` 設成 False，打開網址就能操作資料庫，所以 Codespaces 的連接埠要維持 **Private**。

### 填連線資訊

從「連接埠」分頁打開 8080，按 Add New Server：

| 欄位 | 值 |
| --- | --- |
| 主機 | `cxcxc-db` |
| 埠 | 5432 |
| 資料庫 | reviews |
| 帳號 | postgres（之後會換成應用程式專用帳號） |
| 密碼 | 用安全的方式另外給，不寫在同一份文件 |

**主機不能填 `localhost`。**對 pgAdmin 來說，`localhost` 是它自己的容器。兩個容器在同一個 compose 網路裡，用服務名稱就能互相找到，和 [[2026-12-18 Dockerfile 與 compose 語法|compose 那篇]]的 checker 是同一個道理。

### 先確認連對地方

**為什麼要做：**之後會有不只一個帳號、不只一座資料庫，連錯地方改資料會出事。

```sql
SELECT current_database(), current_user, version();
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `SELECT` | 查詢，把結果列出來，不會改到資料 |
| `current_database()` | 現在連到哪一個資料庫 |
| `current_user` | 現在用哪個帳號 |
| `version()` | 資料庫是哪一版 |

我的結果：資料庫 `reviews`、帳號 `postgres`、版本 PostgreSQL 18.7。確認過才開始動手。

## 3-1 管好資料，改錯能反悔

### 建表：把規則寫在表上

```sql
CREATE TABLE reviews (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  course     text NOT NULL,
  reviewer   text NOT NULL,
  content    text NOT NULL,
  source     text NOT NULL DEFAULT '官網留言',
  status     text NOT NULL DEFAULT '待審核'
             CHECK (status IN ('待審核', '公開', '隱藏')),
  created_at timestamptz NOT NULL DEFAULT now()
);
```

`CREATE TABLE reviews (...)` 是**建立一張叫 `reviews` 的表**，括號裡一行是一個欄位，寫法是「欄位名稱、資料型別、規則」。

| 型別和規則 | 意思 |
| --- | --- |
| `bigint` | 很大的整數 |
| `text` | 文字，不限長度 |
| `timestamptz` | 日期時間，會處理時區 |
| `now()` | 現在的時間 |
| `PRIMARY KEY` | 主鍵：每一筆的身分證字號，不能重複、不能空白 |

| 語法 | 作用 |
| --- | --- |
| `GENERATED ALWAYS AS IDENTITY` | 編號自動產生 |
| `NOT NULL` | 必填 |
| `DEFAULT` | 沒填就用預設值，新評論自動是待審核 |
| `CHECK` | 只能填這幾種值 |

**為什麼寫在表上：**規則只寫在應用程式裡，換一支程式寫入就可能繞過。寫在表上，誰來寫都要遵守。

### 新增和查詢

```sql
INSERT INTO reviews (course, reviewer, content) VALUES
  ('aws-saa', 'student-a', '實作步驟很細，照著做就會動。'),
  ('aws-saa', 'student-b', '沒有雲端背景也跟得上。'),
  ('gcp-ace', 'student-c', '架構的演變講得很完整。');

SELECT id, course, reviewer, content, status
FROM reviews
WHERE course = 'aws-saa' AND status = '待審核';
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `INSERT INTO 表 (欄位) VALUES (值)` | 新增資料，一組括號是一筆 |
| `SELECT 欄位 FROM 表` | 從哪張表查哪些欄位。`SELECT *` 是全部欄位 |
| `WHERE` | 篩選條件，只留符合的 |
| `AND` | 兩個條件都要符合 |

新增時只填三欄，其他都靠預設值。查詢用兩個條件篩選，得到 id 1 和 2 兩筆，`gcp-ace` 那筆不會出現。

### 修改：用 id 當條件，再看改了哪一筆

```sql
UPDATE reviews
SET status = '公開'
WHERE id = 2
RETURNING id, course, reviewer, status;
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `UPDATE 表` | 修改已經存在的資料 |
| `SET 欄位 = 新的值` | 把哪個欄位改成什麼 |
| `WHERE id = 2` | 只改這一筆 |
| `RETURNING` | 改完順便把改到的資料列出來 |

**沒寫 `WHERE` 會改到整張表。**先查出要改的 id，再用 id 當條件；`RETURNING` 會列出實際改到的資料，我的結果是只有 id 2 一筆。

### 反悔：先開交易再動手

平常每個指令一執行就生效。用 `BEGIN` 開始一個交易，在 `COMMIT` 之前都還能取消。這裡故意刪掉整張表：

```sql
BEGIN;
DELETE FROM reviews;             -- 忘了寫 WHERE
SELECT count(*) FROM reviews;    -- 0

ROLLBACK;
SELECT count(*) FROM reviews;    -- 3，救回來了
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `BEGIN` | 開始一個交易：接下來的修改先不算數 |
| `COMMIT` | 確定：把交易裡的修改正式存起來 |
| `ROLLBACK` | 反悔：取消交易裡的所有修改，回到 `BEGIN` 之前 |
| `DELETE FROM 表` | 刪除資料，表還在。沒寫 `WHERE` 就是全部刪掉 |
| `count(*)` | 數有幾筆 |
| `--` | 後面是註解，不會執行 |

可以想成編輯文件：`BEGIN` 是開始改，`COMMIT` 是存檔，`ROLLBACK` 是不存檔直接關掉。

確認沒問題才 `COMMIT`。**`COMMIT` 之後就不能 `ROLLBACK` 了**，那時候要靠備份。

### 刪掉容器，資料還在嗎

```bash
docker compose rm -sf cxcxc-db    # 停掉並刪除容器
docker compose up -d              # 重新建一個
docker compose exec cxcxc-db psql -U postgres -d reviews -c "SELECT count(*) FROM reviews;"
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `docker compose rm -sf cxcxc-db` | 刪除容器。`-s` 先停止，`-f` 不再詢問 |
| `docker compose exec cxcxc-db ...` | 到 `cxcxc-db` 容器裡面執行後面的指令 |
| `psql` | PostgreSQL 的文字版操作工具，和 pgAdmin 做的事一樣 |
| `-U postgres` | 用哪個帳號 |
| `-d reviews` | 連到哪個資料庫 |
| `-c "..."` | 執行引號裡的 SQL，做完就離開 |

後面幾篇的指令大多是「`docker compose exec 容器` + 工具 + 參數」這個組合。

結果還是 **3 筆**。容器只是跑程式的地方，資料在 `db-data` 資料卷裡，新容器掛上同一個資料卷就接著用。

- 這裡的 `psql` 沒有問密碼，因為是在資料庫容器**裡面**走本機連線，官方映像檔預設信任。從別的容器連進來就一定要密碼。
- 資料庫重開後，pgAdmin 會跳出連線中斷，按 Continue 就會重新連線。

> [!warning] 真的會刪掉資料的是 `docker compose down -v`
> `-v` 會連資料卷一起刪。`rm` 和不加 `-v` 的 `down` 都不會動到具名的資料卷。

## 踩過的坑

**漏做了 UPDATE 那一步。**做完整個單元回頭核對，才發現 id 2 沒有改成公開。補做之後重新查一次：

| id | reviewer | status |
| --- | --- | --- |
| 1 | student-a | 待審核 |
| 2 | student-b | **公開** |
| 3 | student-c | 待審核 |

只看筆數是 3，看不出少做一步。**驗證時要連內容一起看**，不能只數有幾筆。

## 重點整理

- 密碼放 `.env`，資料放資料卷，版本寫死。
- 容器之間用**服務名稱**連線，不是 `localhost`。
- 動手前先確認連到哪座資料庫、用哪個帳號。
- `UPDATE` 和 `DELETE` 先想 `WHERE`；危險操作先 `BEGIN`。

下一篇是 [[2026-12-28 PostgreSQL 應用程式帳號與權限|應用程式帳號與權限]]：現在用的是管理帳號 `postgres`，什麼都能做，接下來要給應用程式一個只能查詢、新增、修改的專用帳號。

## 觀念問答

**Q：PostgreSQL 的架構圖在講什麼？**

資料放在容器外的 volume，容器刪掉資料還在。密碼放 `.env`，不進 Git。pgAdmin 是操作畫面，exporter 把狀態交給 Prometheus。

**Q：`BEGIN` 這些指令是做什麼的？**

`BEGIN` 開始一個交易，接下來的修改先不算數。`COMMIT` 是確定存起來，`ROLLBACK` 是全部反悔。

## 延伸閱讀

- [[2026-12-18 Dockerfile 與 compose 語法|Dockerfile 與 compose 語法]]
- [[2026-12-28 Trivy 上線前資安檢查|Trivy 上線前資安檢查]]：`.env` 被 commit 進去會怎樣
- [[2026-12-18 Prometheus 介紹|Prometheus 介紹]]
