---
title: PostgreSQL 找出誰擋住誰
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
description: 使用者送出後一直轉，不一定是資料庫壞掉，可能是有人開了交易沒結束。用 pg_stat_activity 和 pg_blocking_pids 找出源頭，只中斷那一個連線。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 6-1。使用者按了送出，畫面一直轉。這時**不用整座資料庫重開**，先找出是誰擋住誰，只處理有問題的那一個。

## 一句話解釋

交易像進試衣間：`BEGIN` 是進去鎖門，`COMMIT` 或 `ROLLBACK` 是出來。有人**鎖了門卻在裡面發呆**，外面的人就只能一直排隊。

```mermaid
sequenceDiagram
  participant P as postgres 的視窗
  participant R as id = 1 的評論
  participant A as cxcxc_app 的視窗
  participant M as 管理者
  P->>R: BEGIN，改成「隱藏」，沒有 COMMIT
  Note over P,R: 這一筆被占住
  A->>R: 想改成「公開」
  Note over R,A: 一直等
  M->>M: pg_blocking_pids 查出源頭
  M->>P: pg_terminate_backend 中斷
  P--xR: 還沒提交的修改取消
  R-->>A: UPDATE 1，恢復正常
```

## 1. 看現在有誰在連線

**為什麼要做：**不知道是誰，就不知道該找誰，也不能隨便中斷。

```sql
SELECT pid, usename, state, wait_event_type, left(query, 40) AS query
FROM pg_stat_activity
WHERE datname = 'reviews';
```

`pg_stat_activity` 是資料庫**自己記錄的連線清單**，一列就是一個連線，可以像查一般的表一樣查它。`left(query, 40)` 是只取前 40 個字，`WHERE datname = 'reviews'` 是只看連到 `reviews` 的。

| 欄位 | 意思 |
| --- | --- |
| `pid` | 連線編號，之後要中斷就靠它 |
| `usename` | 用哪個帳號連進來的（欄位名稱就是這樣拼，不是 username） |
| `state` | 現在的狀態 |
| `wait_event_type` | 在等什麼 |
| `query` | 正在跑的指令；閒著的連線顯示的是**最後一次**跑的指令 |

`state` 最常看到這三種：

| 狀態 | 意思 | 要不要管 |
| --- | --- | --- |
| `active` | 正在執行 | 正常；跑很久或在等別人才要看 |
| `idle` | 連著，但閒著 | 正常 |
| `idle in transaction` | 交易開著，卻沒有在做事 | **要注意**，可能正占著資料 |

我查到 5 個連線：`cxcxc_app` 2 個都是 `idle`；`postgres` 3 個，其中 1 個 `active` 就是這句查詢自己。

## 2. 做出一個卡住的情況

開兩個視窗。先用 `postgres` 改 id 1，**故意不 COMMIT**：

```sql
-- postgres 的新視窗
BEGIN;
UPDATE reviews SET status = '隱藏' WHERE id = 1;
```

**指令說明：**

| 指令 | 在做什麼 |
| --- | --- |
| `BEGIN` | 開始一個交易，接下來的修改先不算數 |
| `UPDATE ... SET ... WHERE` | 修改符合條件的資料，這裡是把 id 1 改成「隱藏」 |
| `COMMIT` | 確定存起來，並放開占住的資料。**這裡故意不執行** |
| `ROLLBACK` | 取消修改，也會放開占住的資料 |

畫面顯示 `UPDATE 1`，看起來已經成功，其實交易還沒結束，這一筆還被占著。

再用 `cxcxc_app` 改同一筆：

```sql
-- cxcxc_app 的視窗
UPDATE reviews SET status = '公開' WHERE id = 1;
```

畫面停在 `Waiting for the query to complete…`，一直計時。使用者看到的「一直轉」就是這樣來的。

被擋住的只有**要改同一筆**的人。改其他評論、或只是查詢，都不受影響。

## 3. 查出是誰擋住誰

**為什麼要做：**中斷正在等的人沒有用，下一個人來還是會卡住，要找到**源頭**。

```sql
SELECT w.pid AS waiting_pid, w.usename AS waiting_user,
       b.pid AS blocking_pid, b.state AS blocking_state,
       left(b.query, 50) AS blocking_query
FROM pg_stat_activity w
JOIN pg_stat_activity b ON b.pid = ANY(pg_blocking_pids(w.pid));
```

`JOIN ... ON` 是**把兩份清單照條件配對**。這裡把同一份連線清單用兩次，一份當「在等的人」，一份當「擋路的人」，配成一列一列的「誰在等誰」。

`w` 是在等的人（waiting），`b` 是擋路的人（blocking）。`pg_blocking_pids()` 給它一個連線編號，它會回答是誰擋住這個連線。

我的結果：

| waiting_pid | waiting_user | blocking_pid | blocking_state | blocking_query |
| --- | --- | --- | --- | --- |
| 6625 | cxcxc_app | **6626** | `idle in transaction` | BEGIN;… |

讀法是：`cxcxc_app` 在等 6626，而 6626 開了交易卻放著不管。

## 4. 中斷源頭，確認恢復

> [!warning] 中斷之前先看清楚
> 中斷會取消對方**還沒提交的修改**。先看 `blocking_query` 和帳號，確認那個連線在做什麼，能聯絡到人就先聯絡。

```sql
SELECT pg_terminate_backend(6839);
```

`pg_terminate_backend(編號)` 是**強制中斷那個連線**，效果像把對方的視窗關掉。

括號裡填自己查到的 `blocking_pid`，**每次都不一樣**。回傳 `true` 就是已經送出中斷。

`cxcxc_app` 那邊馬上完成，顯示 `UPDATE 1`，前後總共等了 **22.8 秒**。那筆評論最後是「公開」，因為 `postgres` 的「隱藏」沒有提交，被取消了。

> [!note] 為什麼這裡是 6839，不是 6626
> 這個情況我做了兩次。重做時是新的連線，編號就換了。所以中斷之前要**重新查一次**，不要拿舊的編號來用，不然可能中斷到別人。

## 補充：取消查詢和中斷連線

這段是講義以外的補充。PostgreSQL 有兩個很像的函式：

| | 做什麼 | 對 `idle in transaction` |
| --- | --- | --- |
| `pg_cancel_backend(pid)` | 只取消正在跑的那句指令，連線還在 | 沒有用，因為它沒有在跑指令 |
| `pg_terminate_backend(pid)` | 整個連線中斷 | 有用，交易會跟著取消 |

如果只是某句查詢跑太久，先用 `pg_cancel_backend`，影響比較小。

## 怎麼避免

- 改完馬上 `COMMIT` 或 `ROLLBACK`，不要開著交易去做別的事。
- 在 pgAdmin 自己打了 `BEGIN`，離開座位前先確認有結束。
- 正式環境可以設定 `idle_in_transaction_session_timeout`，交易閒置太久就由資料庫自動中斷（講義以外的補充）。

## 重點整理

- 一直轉不代表資料庫壞掉，先查 `pg_stat_activity`。
- 看到 `idle in transaction` 就是頭號嫌疑犯。
- 用 `pg_blocking_pids` 找**擋路的人**，不是中斷在等的人。
- 中斷前重新查編號，並確認它在做什麼。

下一個單元是 6-2：找出最拖累資料庫的查詢，知道先改哪一個。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 換一座資料庫還原|上一篇：換一座資料庫還原]]
- [[2026-12-28 PostgreSQL 索引的代價|索引的代價]]：建索引時也會讓寫入排隊等
- [[2026-12-28 PostgreSQL 架設、連線與資料保存|架設、連線與資料保存]]：交易的 BEGIN、COMMIT、ROLLBACK
