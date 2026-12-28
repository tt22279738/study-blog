---
title: PostgreSQL 找出最拖累的查詢
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 用 pg_stat_statements 統計每種查詢跑了幾次、花了多少時間。單次只要 0.05 毫秒的查詢，因為跑了 10 萬次，反而比單次 280 毫秒的查詢更耗資源。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 6-2。[[2026-12-28 PostgreSQL 找出誰擋住誰|上一篇]]處理的是「現在卡住了」，這一篇處理的是「整體變慢了，**該先改哪一個查詢**」。

## 一句話解釋

像記帳：一杯 50 元的飲料不貴，但每天喝，一個月加起來可能比偶爾吃一次大餐還多。**要看總共花多少，不能只看單次貴不貴。**

## 結果先講

| 查詢 | 跑了幾次 | 單次時間 | 總共花掉 |
| --- | --- | --- | --- |
| 最新 20 則評論 | 101,062 | 0.05 毫秒 | **4,556 毫秒** |
| 關鍵字搜尋 | 5 | **280.19 毫秒** | 1,401 毫秒 |

關鍵字搜尋單次慢了約 5,600 倍，但真正占用資料庫最多時間的，是**單次很快、次數很多**的最新評論，總共是關鍵字搜尋的 3 倍多。

## 1. 打開查詢統計

**為什麼要做：**上一篇的 `pg_stat_activity` 只看得到**現在**，看不到過去累積多少。

在 `compose.yaml` 的 `cxcxc-db`，`image: postgres:18.7` 的下一行加上：

```yaml
    command: postgres -c shared_preload_libraries=pg_stat_statements
```

| 設定 | 在做什麼 |
| --- | --- |
| `command:` | 指定容器啟動時要執行的指令 |
| `postgres -c 設定=值` | 啟動資料庫，順便改一個設定 |
| `shared_preload_libraries` | 資料庫啟動時要一起載入的模組 |
| `pg_stat_statements` | 統計每一種查詢跑了幾次、花多久的模組 |

存檔後重開資料庫，再啟用它：

```bash
docker compose up -d
docker compose exec cxcxc-db psql -U postgres -d reviews \
  -c "CREATE EXTENSION pg_stat_statements;"
```

| 指令 | 在做什麼 |
| --- | --- |
| `docker compose up -d` | 發現設定有改，就用新設定重建那個容器。資料在資料卷裡，不會不見 |
| `CREATE EXTENSION` | 在這個資料庫裡**啟用擴充功能**，之後就能查它的統計表 |

兩步都要做：第一步是載入模組，第二步是讓這個資料庫可以查它。

> [!warning] 重開會中斷所有連線
> 這個設定一定要重開才生效，正式環境要排在維護時間做。

## 2. 製造兩種流量

**為什麼要做：**只有一種查詢，比較不出誰比較耗資源。

第一種是最新 20 則評論，10 個連線查 10 秒：

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -c 10 -j 2 -T 10 \
  -f /bench/latest20.sql reviews | tail -4
```

第二種是關鍵字搜尋，只查 5 次：

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -t 5 \
  -f /bench/keyword.sql reviews | tail -4
```

| 指令 | 在做什麼 |
| --- | --- |
| `pgbench` | 壓力測試工具，重複執行同一個 SQL 檔 |
| `-T 10` | 跑 10 **秒**，次數不限（大寫 T） |
| `-t 5` | 每個連線跑 5 **次**（小寫 t） |
| `tail -4` | 只顯示最後 4 行，前面的設定資訊不看 |

我的結果：

| | 平均等待 | 每秒完成（tps） |
| --- | --- | --- |
| 最新 20 則評論 | 0.988 毫秒 | 10,121 |
| 關鍵字搜尋 | 282.047 毫秒 | 3.5 |

只看到這裡，會覺得該先改關鍵字搜尋，因為它慢很多。

## 3. 依總耗時排序

**為什麼要做：**只看單次時間，會漏掉很快但次數很多的查詢。

```sql
SELECT calls, round(mean_exec_time::numeric, 2) AS mean_ms,
       round(total_exec_time::numeric) AS total_ms, left(query, 60) AS query
FROM pg_stat_statements
WHERE query LIKE 'SELECT%FROM reviews%'
ORDER BY total_exec_time DESC LIMIT 5;
```

| 指令 | 在做什麼 |
| --- | --- |
| `calls` | 這種查詢跑過幾次 |
| `mean_exec_time` | 平均每次花幾毫秒 |
| `total_exec_time` | 全部加起來花幾毫秒，大約是次數 × 平均 |
| `round(..., 2)` | 四捨五入到小數第 2 位 |
| `::numeric` | 轉換型別，這樣才能指定要留幾位小數 |
| `WHERE query LIKE ...` | 只看查 `reviews` 的，過濾掉系統自己的查詢 |
| `ORDER BY ... DESC LIMIT 5` | 從花最多的開始排，只看前 5 名 |

我的結果：

| calls | mean_ms | total_ms | query |
| --- | --- | --- | --- |
| 101062 | 0.05 | 4556 | `SELECT * FROM reviews WHERE course = $1 AND status = $2 ORDE` |
| 5 | 280.19 | 1401 | `SELECT count(*) FROM reviews WHERE content LIKE $1` |

`$1`、`$2` 是把實際的值拿掉後留下的位置。查 `aws-saa` 和查 `gcp-ace` 只是值不一樣，會算成**同一種查詢**，次數加在一起。最後的 `ORDE` 是因為只取前 60 個字，被切掉了。

> [!note] 為什麼 pgbench 是 0.988 毫秒，這裡只有 0.05 毫秒
> `pg_stat_statements` 只算資料庫**執行**那句查詢的時間。pgbench 算的是從送出到收到結果，還包含來回傳送，以及 10 個連線互相排隊的時間。

## 4. 分辨兩種該改的查詢

**為什麼要做：**兩種查詢的問題不一樣，做法也不一樣。

| | 最新 20 則評論 | 關鍵字搜尋 |
| --- | --- | --- |
| 問題 | 不慢，但**次數很多** | **單次很慢** |
| 誰會有感覺 | 資料庫整體負擔變重 | 搜尋的人要等 |
| 怎麼改 | 減少查詢次數，例如把結果暫存一段時間 | 改查詢方式，或換適合的索引 |

最新評論已經有索引，單次很難再快了。如果把結果暫存 10 秒，這 10 秒內不管多少人看同一門課，都只查資料庫一次。

關鍵字搜尋慢，是因為 `LIKE '%關鍵字%'` 用不到一般的索引，每次都要讀完整張表，原因在[[2026-12-28 PostgreSQL 用索引加快查詢|用索引加快查詢]]那篇的第 6 段。

## 重點整理

- 先看 `total_exec_time` 決定**先改哪個**，再看 `calls` 和 `mean_exec_time` 決定**怎麼改**。
- 次數多：想辦法少查。單次慢：想辦法查快一點。
- 跟開發團隊討論時拿這張表出來，有數字就不用猜。

到這裡手上有三個工具：

| 遇到什麼 | 用什麼 |
| --- | --- |
| 現在卡住了 | `pg_stat_activity`、`pg_blocking_pids` |
| 整體變慢，不知道先改誰 | `pg_stat_statements` |
| 知道是哪一句，想知道為什麼慢 | `EXPLAIN ANALYZE` |

下一個單元是 7-1：資料庫一停就告警，不用等使用者回報。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 找出誰擋住誰|上一篇：找出誰擋住誰]]
- [[2026-12-28 PostgreSQL 用索引加快查詢|用索引加快查詢]]：找到慢的查詢之後，用 EXPLAIN ANALYZE 看原因
- [[2026-12-18 Prometheus 監控實作|Prometheus 監控實作]]
