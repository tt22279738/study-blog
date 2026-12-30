---
title: PostgreSQL 索引的代價
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 索引會占空間、拖慢寫入，建立時還會卡住網站。量出多四個索引慢多少、看一筆評論等了 25.7 秒，再用 CONCURRENTLY 避開，最後刪掉沒人用的索引。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 4-2。上一篇加一個索引，查詢快了一千多倍，很容易想說「那每個欄位都加」。這一篇就是看**為什麼不行**。

## 一句話解釋

索引像書後面的索引頁：找東西快很多，但**書變厚了**，而且**每加一段內容，索引頁也要跟著改**。

| 代價 | 我量到的 | 怎麼處理 |
| --- | --- | --- |
| 占空間 | 資料 189 MB，兩個索引就 52 MB | 只建用得到的 |
| 拖慢寫入 | 多四個索引，每秒寫入少約 7% | 刪掉沒人用的 |
| 建立時卡住寫入 | 一筆評論等了 25.7 秒 | 改用 `CONCURRENTLY` |

## 1. 看索引占多少空間

**為什麼要做：**空間會影響費用，也會影響備份和還原要花的時間。

```sql
SELECT pg_size_pretty(pg_table_size('reviews')) AS table_size,
       pg_size_pretty(pg_indexes_size('reviews')) AS index_size;
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `pg_table_size()` | 這張表的資料占多少空間 |
| `pg_indexes_size()` | 這張表所有索引加起來占多少空間 |
| `pg_size_pretty()` | 把一長串位元組換成看得懂的 MB、GB |
| `AS table_size` | 替結果的欄位取名字 |

我的結果是資料 **189 MB**、索引 **52 MB**。這時只有兩個索引：主鍵，和上一篇加的 `reviews_course_created_idx`。

## 2. 多加四個索引，看寫入慢多少

**為什麼要做：**每寫一筆評論，這張表的每個索引都要更新一次。索引越多，寫一筆要做的事越多。

先量一次寫入速度：

```bash
docker compose exec cxcxc-db pgbench -n -U postgres -c 10 -j 2 -T 10 \
  -f /bench/insert.sql reviews
```

`pgbench` 是壓力測試工具。這次重複執行的是 `insert.sql`，所以量的是**寫入**速度，上一篇量的是查詢。參數意思在 [[2026-12-28 PostgreSQL 用索引加快查詢|上一篇]]。

再加四個索引，用同一個指令再量一次：

```sql
CREATE INDEX reviews_reviewer_idx ON reviews (reviewer);
CREATE INDEX reviews_status_idx ON reviews (status);
CREATE INDEX reviews_source_idx ON reviews (source);
CREATE INDEX reviews_created_idx ON reviews (created_at);
```

| | 加之前 | 多四個索引後 |
| --- | --- | --- |
| 每秒寫入（tps） | 4,204 | **3,894** |
| 平均每次等待 | 2.378 毫秒 | 2.568 毫秒 |
| 10 秒內寫入 | 42,066 筆 | 38,900 筆 |

每秒少寫大約 310 筆，慢了約 **7%**。講義的機器是少 13%，數字會因機器而不同，但方向一樣：變慢。

量完把壓測寫進去的評論清掉：

```sql
DELETE FROM reviews WHERE reviewer = 'student-bench';
```

`DELETE FROM ... WHERE` 是**刪掉符合條件的資料**，這裡只刪壓測寫進去的，其他評論不會動到。

結果是 `DELETE 80966`，剛好等於兩次壓測的 42,066 + 38,900。

## 3. 一般的 CREATE INDEX 會卡住寫入

**為什麼要做：**練習環境卡一下沒關係，網站上線後卡住，使用者就送不出評論。

開兩個視窗，先在 `postgres` 的視窗加索引，馬上切到 `cxcxc_app` 的視窗寫一筆評論：

```sql
-- postgres 的視窗
CREATE INDEX reviews_content_idx ON reviews (content);
```

```sql
-- cxcxc_app 的視窗
INSERT INTO reviews (course, reviewer, content)
VALUES ('aws-saa', 'student-e', '每個觀念都有動手做的機會。');
```

```mermaid
sequenceDiagram
  participant P as postgres（加索引）
  participant T as reviews 表
  participant A as cxcxc_app（寫評論）
  P->>T: CREATE INDEX 開始，鎖住寫入
  A->>T: INSERT 一筆評論
  Note over A,T: 一直等，等了 25.7 秒
  T-->>P: 索引建好（27.2 秒），解開鎖
  T-->>A: INSERT 0 1，這時才寫進去
```

建索引花了 **27.2 秒**，那筆評論等了 **25.7 秒**。少的一秒多，是我切換視窗的時間。

寫入會被擋，是因為資料庫要照著一份不會變動的資料來建索引。這段時間**查詢還是可以用**，被擋的是新增、修改和刪除。

## 4. 改用 CONCURRENTLY，寫入不用等

**為什麼要做：**網站不能為了加索引而停下來。

先刪掉剛剛的索引：

```sql
DROP INDEX reviews_content_idx;
```

`DROP INDEX` 是**刪掉索引**，表裡的資料不受影響，只是查詢可能變慢。

**再執行一次**（和上面分開）：

```sql
CREATE INDEX CONCURRENTLY reviews_content_idx ON reviews (content);
```

`CONCURRENTLY` 是「同時進行」的意思。資料庫會分幾次建索引，期間別人可以繼續寫。照講義，索引還在建的時候，同一筆 `INSERT` 只要 **0.44 秒**就完成。

> [!note] 這一步的紀錄
> 我第二次寫入同一筆評論花了 319 毫秒，但沒有截到 `CREATE INDEX CONCURRENTLY` 的畫面，所以這一步以講義的數字為準。

| | `CREATE INDEX` | `CREATE INDEX CONCURRENTLY` |
| --- | --- | --- |
| 建立期間能不能寫入 | 不行，要等 | 可以 |
| 建立時間 | 比較短 | 比較久，因為要分幾次做 |
| 能不能和別的指令一起跑 | 可以 | 不行，要單獨執行 |
| 中途取消 | 不會留下東西 | 會留下不能用的索引，要先刪再重建 |
| 適合 | 練習、還沒上線 | **已經有人在用的網站** |

## 5. 找出沒人用的索引，刪掉

**為什麼要做：**沒人用的索引只會占空間、拖慢寫入，一點好處都沒有。

```sql
SELECT indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname = 'reviews'
ORDER BY idx_scan;
```

`pg_stat_user_indexes` 是資料庫**自己記錄的索引使用統計**，像一張表一樣可以查。`WHERE relname = 'reviews'` 是只看 `reviews` 這張表的索引，`ORDER BY idx_scan` 是從最少用的開始排。

`idx_scan` 是這個索引被用過幾次。我的結果：

| 索引 | 用過幾次 | 大小 | 決定 |
| --- | --- | --- | --- |
| `reviews_status_idx` | 0 | 7,496 kB | 刪 |
| `reviews_source_idx` | 0 | 7,592 kB | 刪 |
| `reviews_created_idx` | 0 | 23 MB | 刪 |
| `reviews_content_idx` | 0 | 10 MB | 刪 |
| `reviews_reviewer_idx` | 1 | 31 MB | 刪 |
| `reviews_pkey` | 1 | 23 MB | **留** |
| `reviews_course_created_idx` | 107,706 | 34 MB | **留** |

不能只看次數，有兩個 1 次要分開看：

- `reviews_reviewer_idx` 的 1 次，是剛剛清壓測資料時用到的，平常沒有人這樣查，可以刪。
- `reviews_pkey` 是主鍵，負責保證編號不重複。**次數再少也不能刪。**

```sql
DROP INDEX reviews_reviewer_idx, reviews_status_idx,
  reviews_source_idx, reviews_created_idx, reviews_content_idx;
```

刪掉這五個，大約省下 79 MB，以後每次寫入也少更新五個索引。

> [!warning] 正式環境要觀察夠久再刪
> 有些查詢一個月才跑一次，例如月報表。至少等它跑過一次，再決定這個索引是不是真的沒人用。

## 重點整理

- 索引用**空間**和**寫入速度**，換查詢速度。只替真的有人在用的查詢建。
- 網站上線後加索引，用 `CREATE INDEX CONCURRENTLY`，而且要單獨執行。
- 用 `idx_scan` 看索引有沒有人用，沒用的刪掉，**主鍵除外**。

下一個單元是 5-1：資料表被誤刪，用備份救回來。

## 觀念問答

**Q：單元 4-2 在做什麼？**

看索引的代價。索引會占空間，寫入也慢了約 7%。一般的 `CREATE INDEX` 建立時會擋住寫入，加 `CONCURRENTLY` 就不擋，但比較久，而且不能放在交易裡。沒人用的索引就刪掉。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 用索引加快查詢|上一篇：用索引加快查詢]]
- [[2026-12-28 PostgreSQL 應用程式帳號與權限|應用程式帳號與權限]]：`cxcxc_app` 這個帳號怎麼來的
