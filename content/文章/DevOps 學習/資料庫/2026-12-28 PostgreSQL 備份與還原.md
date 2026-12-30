---
title: PostgreSQL 備份與還原
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 用 pg_dump 備份，故意刪掉整張評論表，再用 pg_restore 救回 1,000,006 筆。備份之後才寫進來的 3 筆救不回來，這就是要定期備份的原因。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 5-1。前面已經用資料卷（volume）把資料留在容器外面，為什麼還要備份？因為**資料卷只防得了容器被刪，防不了有人下指令刪資料**。

```mermaid
flowchart LR
  A["備份<br/>1,000,006 筆"] --> B["又進來 3 筆<br/>1,000,009 筆"] --> C["整張表<br/>被刪掉"] --> D["用備份還原<br/>1,000,006 筆"]
```

## 結果先講

| | 總筆數 | 備份後才來的 3 筆 |
| --- | --- | --- |
| 刪表前 | 1,000,009 | 在 |
| 刪表後 | 查不到，表不存在 | 不在 |
| 還原後 | **1,000,006** | **0，救不回來** |

還原只能回到**備份那一刻**。

## 1. 做一份備份

```bash
docker compose exec cxcxc-db pg_dump -U postgres -Fc \
  -f /backup/reviews.dump reviews
ls -lh backup
```

`pg_dump` 是**把一個資料庫匯出成檔案**，也就是備份。`ls -lh backup` 是列出 `backup` 資料夾裡的檔案和大小，確認真的有存到。

| 參數 | 意思 |
| --- | --- |
| `-Fc` | 用自訂格式（custom），有壓縮，之後用 `pg_restore` 還原 |
| `-f` | 存成哪個檔案 |
| 最後的 `reviews` | 要備份的資料庫名稱 |

我的備份檔是 **13 MB**。備份期間評論照常可以寫入，網站不用停。

`/backup` 是容器裡的路徑，在 compose 裡對應到外面的 `backup` 資料夾，所以容器刪掉，備份檔還在。

## 2. 檢查備份檔裡有什麼

**為什麼要做：**備份做錯，通常到要還原那天才發現，那時就來不及了。

```bash
docker compose exec cxcxc-db pg_restore --list /backup/reviews.dump
```

`pg_restore` 是**把 `pg_dump` 做的備份放回資料庫**。加上 `--list` 就只看目錄，不動資料庫。

這個指令只列出內容，不會真的還原。看清單裡有沒有這幾種：

| 清單裡的字 | 是什麼 |
| --- | --- |
| `TABLE` | 表的結構 |
| `TABLE DATA` | 表裡的資料 |
| `ACL` | 給應用程式帳號的權限 |
| `INDEX` | 索引 |

最上面還會寫備份時間（`Archive created at`）和資料庫名稱（`dbname`），可以確認沒有拿錯檔案。

## 3. 備份後又進來三筆，然後表被刪掉

**為什麼要做：**真實的誤刪，不會剛好發生在備份完的那一刻。

```sql
INSERT INTO reviews (course, reviewer, content) VALUES
  ('aws-saa', 'student-late-1', '重點抓得很準。'),
  ('aws-aif', 'student-late-2', '回公司馬上用得到。'),
  ('gcp-ace', 'student-late-3', '很值得，期待下一門課。');
SELECT count(*) FROM reviews;
```

這時是 **1,000,009 筆**，先記下來。再模擬誤刪：

```sql
DROP TABLE reviews;
```

`DROP TABLE` 是**刪掉整張表**，資料、結構、索引都會一起不見。沒有先 `BEGIN` 的話，執行完就不能 `ROLLBACK`。

再查一次筆數，整張表已經不見了：

```
ERROR:  relation "reviews" does not exist
SQL state: 42P01
```

> [!warning] 刪之前先看備份在不在
> 執行 `DROP TABLE` 前，先用 `ls -lh backup` 確認備份檔真的存在。

## 4. 用備份還原

```bash
docker compose exec cxcxc-db pg_restore -U postgres -d reviews /backup/reviews.dump
```

這次沒有 `--list`，所以是真的還原。`-d reviews` 是還原到哪個資料庫。

**沒有出現任何訊息就是成功。**表、資料、索引、權限會一次放回來。

接著一定要再跑這一行：

```bash
docker compose exec cxcxc-db psql -U postgres -d reviews -c "ANALYZE reviews;"
```

`ANALYZE` 是**叫資料庫重新認識這張表**：抽樣看一下有幾筆、每個欄位大概有哪些值，記成統計資料。它不會改到任何一筆評論。

名字很像，但和 `EXPLAIN ANALYZE` 是兩件事：

| 指令 | 在做什麼 |
| --- | --- |
| `ANALYZE 表` | 更新統計資料 |
| `EXPLAIN ANALYZE 查詢` | 執行查詢，看每一步花多久 |

**為什麼要做：**資料庫會參考統計資料，例如「這張表大概有幾筆、每門課各占多少」，來決定要不要用索引。還原只放回資料和索引，沒有放回統計資料，`ANALYZE` 就是重新統計一次。

講義實測，10 個人同時查最新 20 則評論：

| | 平均等待 |
| --- | --- |
| 還原後馬上查 | 約 1,100 毫秒 |
| 跑過 `ANALYZE` | 1.0 毫秒 |

資料庫自己也會在背景補做，但要等一段時間，不要靠它。

## 5. 核對筆數

**為什麼要做：**沒有核對，就不知道還原是不是完整。

```bash
docker compose exec cxcxc-db psql -U postgres -d reviews \
  -c "SELECT count(*) FROM reviews;" \
  -c "SELECT count(*) AS late FROM reviews WHERE reviewer LIKE 'student-late%';"
```

我的結果是總共 **1,000,006 筆**，`student-late` 是 **0 筆**。表救回來了，但備份之後的 3 筆不見了。

這樣就能跟主管交代清楚：救回多少、少了多少、少的是哪一段時間的資料。

> [!note] 可以接受掉多少資料？
> 這個問題有個名字叫 **RPO**（Recovery Point Objective，復原點目標）。一天備份一次，最多可能掉一天的資料；一小時備份一次，最多掉一小時。能接受掉多少，決定多久要備份一次。

## 重點整理

- 資料卷防容器被刪，**備份防資料被刪**，兩個都要有。
- 備份完用 `pg_restore --list` 看內容，不要等出事才發現備份是壞的。
- 還原完跑 `ANALYZE`，不然查詢會很慢。
- 還原後**核對筆數**，備份之後才進來的資料救不回來。

下一個單元是 5-2：如果整台主機都壞了，換一座全新的資料庫，這份備份還原得起來嗎？

## 延伸閱讀

- [[文章/小遊戲/2026-12-30 搶救資料庫|搶救資料庫]]：練習備份還原的小遊戲
- [[2026-12-28 PostgreSQL 換一座資料庫還原|下一篇：換一座資料庫還原]]
- [[2026-12-28 PostgreSQL 索引的代價|上一篇：索引的代價]]
- [[2026-12-28 PostgreSQL 架設、連線與資料保存|架設、連線與資料保存]]：資料卷怎麼設定
