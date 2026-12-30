---
title: PostgreSQL 用索引加快查詢
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 放進 100 萬筆評論讓網頁變慢，用 EXPLAIN ANALYZE 找出慢在哪、用 pgbench 量速度，加一個索引後平均等待從 1587 毫秒降到 0.9 毫秒，再看索引幫不上忙的情況。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 4-1。評論越來越多，使用者說網頁變慢。重點是**先量、再改、再用同樣的方法量一次**，不要一開始就加機器。

```mermaid
flowchart LR
  A["放進 100 萬筆"] --> B["EXPLAIN ANALYZE<br/>看慢在哪"] --> C["pgbench<br/>記下現在的數字"] --> D["加索引"] --> E["同樣條件<br/>再量一次"]
```

## 結果先講

同樣是 10 個人同時查 10 秒，我量到的數字：

| | 加索引前 | 加索引後 |
| --- | --- | --- |
| 平均每次等待 | 1,587 毫秒 | **0.926 毫秒** |
| 每秒完成次數（tps） | 6.3 | **10,799** |
| 10 秒內完成 | 70 次 | 107,705 次 |
| 找資料的方式 | 整張表讀完 | 用索引直接找到 |

每秒完成的次數變成大約 **1,700 倍**，機器完全沒換。

## 1. 放進 100 萬筆練習資料

**為什麼要做：**只有幾筆資料時，怎麼查都快，看不出問題。

```bash
docker compose exec cxcxc-db psql -U postgres -d reviews -f /seed/seed_reviews.sql
```

`psql -f 檔案` 是**執行整個 SQL 檔**，不用一句一句貼。這個檔案會一次寫入 100 萬筆假評論。

## 2. 看資料庫怎麼找資料

**為什麼要做：**不看就加索引，可能加錯欄位。

要查的是「某一門課最新的 20 則公開評論」。在前面加上 `EXPLAIN ANALYZE`，資料庫會真的執行一次，並列出每一步怎麼做、花多久：

```sql
EXPLAIN ANALYZE
SELECT * FROM reviews
WHERE course = 'aws-saa' AND status = '公開'
ORDER BY created_at DESC
LIMIT 20;
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `EXPLAIN` | 只列出資料庫**打算怎麼找**，不會真的執行 |
| `EXPLAIN ANALYZE` | **真的執行一次**，再列出每一步實際花的時間 |
| `ORDER BY created_at DESC` | 照時間排序，`DESC` 是從新到舊 |
| `LIMIT 20` | 只拿前 20 筆 |

因為 `EXPLAIN ANALYZE` 會真的執行，放在 `UPDATE` 或 `DELETE` 前面就會**真的改到資料**，要小心。

我的結果（節錄）：

```
->  Parallel Seq Scan on reviews  (actual time=1.672..154.949 rows=107708.33 loops=3)
      Filter: ((course = 'aws-saa'::text) AND (status = '公開'::text))
      Rows Removed by Filter: 225626
Execution Time: 242.960 ms
```

| 看到什麼 | 意思 |
| --- | --- |
| `Seq Scan` | 整張表從頭讀到尾 |
| `Parallel`、`loops=3` | 分給 3 個程序一起讀，下面的筆數是**每個程序的平均** |
| `Rows Removed by Filter` | 讀了但不符合條件、被丟掉的筆數 |
| `Execution Time` | 執行花的時間 |

因為 `loops=3`，筆數要乘 3 才是總數：符合條件約 32 萬筆，丟掉約 68 萬筆，加起來就是整張表的 100 萬筆。**為了 20 則評論，讀了 100 萬筆。**

## 3. 模擬 10 個人同時看

**為什麼要做：**一個人查 0.24 秒好像還能接受，但人一多就會互相搶。

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -c 10 -j 2 -T 10 \
  -f /bench/latest20.sql reviews
```

`pgbench` 是 PostgreSQL 附的**壓力測試工具**：假裝有很多人同時連線，重複執行同一個 SQL 檔，再告訴你平均多久、每秒能完成幾次。

| 參數 | 意思 |
| --- | --- |
| `-c 10` | 模擬 10 個連線 |
| `-j 2` | 用 2 個執行緒發送 |
| `-T 10` | 跑 10 秒 |
| `-f` | 要重複執行的 SQL 檔 |
| `-n` | 不要先清理 pgbench 內建的測試表（這裡沒有用到） |

我的結果是平均等 **1587.448 毫秒**，每秒只完成 **6.3 次**。先把這兩個數字記下來。

## 4. 加上索引

```sql
CREATE INDEX reviews_course_created_idx
ON reviews (course, created_at);
```

`CREATE INDEX 索引名稱 ON 表 (欄位)` 是**替這些欄位建立索引**。表裡的資料不會變，只是多一份排好順序的目錄。

索引像書後面的索引頁，先照課程分好，同一門課裡再照時間排好。要找 aws-saa 最新的 20 則，翻到 aws-saa 那一段，從最後面往前拿就好。

**欄位順序有差：**用「等於」篩選的 `course` 放前面，用來排序的 `created_at` 放後面。反過來的話，各門課的評論會混在一起，就不能直接翻到那一段。

## 5. 用同樣的條件再量一次

再跑一次第 2 步的 `EXPLAIN ANALYZE`，照講義會從 `Parallel Seq Scan` 變成：

```
Index Scan Backward using reviews_course_created_idx
```

`Backward` 是從索引尾端往前讀，剛好就是「最新的在前面」，連排序都省了。

再跑一次第 3 步的 pgbench，我的結果是平均 **0.926 毫秒**、每秒 **10,799 次**。

> [!tip] 比較速度要看哪個數字
> 看 `EXPLAIN ANALYZE` 或 pgbench。pgAdmin 右下角的時間包含網路來回，不能拿來比。每台機器的數字也不同，要看的是同一台機器前後差多少。

## 6. 索引幫不上忙的時候

```sql
EXPLAIN ANALYZE
SELECT * FROM reviews
WHERE content LIKE '%架構圖%';
```

`LIKE` 是**模糊比對**，`%` 代表「任何文字都可以」，所以 `'%架構圖%'` 是找內容裡任何位置有「架構圖」的評論。

我的結果又回到整張表讀完：

```
Seq Scan on reviews  (actual time=0.015..318.293 rows=63821.00 loops=1)
  Rows Removed by Filter: 936183
Execution Time: 321.244 ms
```

原因有兩個：

1. 剛剛的索引只有課程和時間，沒有 `content`。
2. 就算替 `content` 加一般的索引也沒用。關鍵字前面有 `%`，不知道開頭是什麼字，就像查字典不知道第一個字，只能一頁一頁翻。

**有索引不代表每個查詢都會變快**，要看查詢條件和索引對不對得上。

## 踩過的坑

**`\` 後面不能再接東西。**行尾的 `\` 意思是「指令還沒完，下一行繼續」。我第二次跑 pgbench 時把兩行併成一行，`\` 還留在中間：

```bash
... -T 10 \ -f /bench/latest20.sql reviews    # 失敗
```

`\` 後面接空格，那個空格會變成參數的一部分，`-f` 就認不出來了。寫成一行就把 `\` 刪掉；要分行，`\` 必須是那一行的**最後一個字**，後面連空格都不能有。

## 重點整理

- 慢了先用 `EXPLAIN ANALYZE` 找原因，看到大表出現 `Seq Scan` 就要留意。
- 用 pgbench 量前後，**條件要一樣**才能比。
- 索引照查詢條件來建：等於的放前面，排序的放後面。
- `LIKE '%關鍵字%'` 用不到一般索引。

下一個單元是 4-2：索引不是免費的，會占空間、拖慢寫入，要看代價是多少，以及怎麼在網站不停的情況下加索引。

## 觀念問答

**Q：單元 4-1 在做什麼？**

查詢很慢，先用 `EXPLAIN ANALYZE` 看，發現是整張表從頭掃。依查詢條件加上索引後再量一次，確認真的變快。

**Q：為什麼每次都要 `ANALYZE`？**

資料庫靠統計資料決定怎麼查。大量匯入或還原後，統計還沒更新，容易選錯方法，所以手動跑一次。平常 autovacuum 會自動做。

補充：PostgreSQL 18 的 `pg_dump` 可以加 `--statistics` 把統計資料一起備份，但[預設不會](https://www.postgresql.org/docs/18/app-pgdump.html)。官方也說還原後再跑一次 `ANALYZE` 仍然有幫助。

**Q：`ANALYZE` 和 `EXPLAIN ANALYZE` 一樣嗎？**

不一樣。前者是更新統計資料，後者是真的執行一次查詢，告訴你每一步花多久。

**Q：PostgreSQL 的 optimize 是什麼？**

PostgreSQL 沒有 `OPTIMIZE` 指令，那是 MySQL 的。這裡指的是一整套做法：加索引、更新統計、看查詢計畫、清掉沒用的索引。功能最接近的指令是 `VACUUM`。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 應用程式帳號與權限|上一篇：應用程式帳號與權限]]
- [[2026-12-28 PostgreSQL 架設、連線與資料保存|架設、連線與資料保存]]
- [[2026-12-18 Prometheus 監控實作|Prometheus 監控實作]]：平常就把數字記下來，變慢時才有得比
