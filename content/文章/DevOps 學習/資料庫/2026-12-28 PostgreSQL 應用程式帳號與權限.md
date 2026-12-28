---
title: PostgreSQL 應用程式帳號與權限
date: 2026-12-28
tags:
  - DevOps
  - 資料庫
  - 資安
description: 不讓應用程式共用管理帳號：建立專用帳號、用 GRANT 只給查詢、新增、修改，再用這個帳號實際連線，確認該做的做得到、不該做的會被擋下來。
---

講義《資料庫維運的主流路線 PostgreSQL》單元 3-2。[[2026-12-28 PostgreSQL 架設、連線與資料保存|上一篇]]都是用管理帳號 `postgres` 操作，它什麼都能做。網站要上線了，這一篇替應用程式開一個**只夠用**的帳號。

## 為什麼不能共用管理帳號

| | 共用 `postgres` | 應用程式用 `cxcxc_app` |
| --- | --- | --- |
| 程式有漏洞或寫錯 | 整張表可能被刪掉 | 刪不掉 |
| 出事時查是誰做的 | 分不出是人還是程式 | 看帳號就知道 |
| 要收回權限 | 一改，大家都受影響 | 只影響應用程式 |

這就是**最小權限原則**：只給工作需要的權限，其他一律不給。

```mermaid
flowchart LR
  H["系統工程師"] -- "postgres<br/>什麼都能做" --> T["reviews 表"]
  A["應用程式"] -- "cxcxc_app<br/>查詢、新增、修改" --> T
  A -. "刪表：被擋下來" .-x T
```

## 1. 建立專用帳號

用 `postgres` 連線執行：

```sql
CREATE ROLE cxcxc_app LOGIN PASSWORD '自己設的密碼';
```

`CREATE ROLE` 是**建立一個資料庫帳號**。PostgreSQL 把帳號叫做 role（角色）。

- `LOGIN` 代表這個帳號可以登入。
- 剛建好時能登入，但還不能讀寫 `reviews`，要另外給權限。

## 2. 只給需要的權限

```sql
GRANT SELECT, INSERT, UPDATE ON reviews TO cxcxc_app;
```

`GRANT` 是**給權限**，讀法是「把（查詢、新增、修改）這幾種權限，在 `reviews` 這張表上，給 `cxcxc_app`」。要收回就用相反的 `REVOKE ... FROM`。

| 權限 | 給不給 | 原因 |
| --- | --- | --- |
| SELECT | 給 | 網站要顯示評論 |
| INSERT | 給 | 使用者要送出評論 |
| UPDATE | 給 | 審核時要改狀態 |
| DELETE | 不給 | 不要的評論改成「隱藏」，紀錄還在 |

刪表（`DROP TABLE`）不在這張清單裡，因為它不是用 `GRANT` 給的，只有**表的擁有者**（這裡是建表的 `postgres`）或超級使用者才能做。

## 3. 用應用帳號測「做得到的事」

**為什麼要做：**用管理帳號測都會成功，測不出權限少給了什麼。

在 pgAdmin 多加一個連線，主機一樣是 `cxcxc-db`，帳號換成 `cxcxc_app`，Maintenance database 改成 `reviews`。打開 Query Tool 後，先看最上面的連線名稱是不是 `reviews/cxcxc_app@cxcxc-db-app`，再執行：

```sql
INSERT INTO reviews (course, reviewer, content)
VALUES ('aws-aif', 'student-d', '準備考試更有方向。')
RETURNING id, reviewer, status;
```

照講義，會新增成功，狀態自動是「待審核」，代表表上的預設值對這個帳號一樣有效。

## 4. 測「不該做的事」會不會被擋

**為什麼要做：**權限有沒有設對，不能只看能不能用，還要看不該做的會不會失敗。

> [!warning] 執行前再看一次連線名稱
> 一定要是 `cxcxc_app`。用 `postgres` 執行，表會真的被刪掉。

```sql
DROP TABLE reviews;
```

`DROP TABLE` 是**把整張表刪掉**，連表的結構都不見。`DELETE` 只刪裡面的資料，表還在。

我的結果：

```
ERROR:  must be owner of table reviews
SQL state: 42501
```

`42501` 是 PostgreSQL 的「權限不足」。這裡**看到錯誤才是成功**。

## 重點整理

- 人和程式各用各的帳號。
- 先想應用程式要做什麼，再決定給什麼，不要先全給再慢慢收。
- 兩種都要測：該做的做得到，不該做的被擋下來。
- 不需要刪除，就用「改狀態」代替，資料和紀錄都留著。

## 延伸閱讀

- [[2026-12-28 PostgreSQL 用索引加快查詢|下一篇：用索引加快查詢]]
- [[2026-12-28 PostgreSQL 架設、連線與資料保存|上一篇：架設、連線與資料保存]]
- [[2026-12-19 Linux 四種權限|Linux 四種權限]]：一樣是只給需要的權限
