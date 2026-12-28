---
title: CloudFormation 變更集與漂移偵測
date: 2026-12-24
description: 兩道安全網：修改前用 Change Set 預覽會不會重建資源，上線後用 Drift Detection 抓出有人繞過範本偷改的設定，用 S3 版本控制實際做一次
tags: [AWS, 雲端, AWS/CloudFormation]
---

[[文章/AWS/2026-12-24 CloudFormation 第一次部署|上一篇]]把 S3 和 VPC 建好了。這一篇處理建好之後的兩個問題：**要改的時候怎麼改才安全**，以及**有人沒照規矩改的時候怎麼發現**。

## 兩道安全網

```mermaid
flowchart TB
  subgraph A["正道：改範本"]
    A1["改 YAML"] --> A2["變更集預覽"] --> A3["執行<br/>UPDATE_COMPLETE"]
  end
  subgraph B["風險：繞過範本"]
    B1["直接在 S3 主控台改"] --> B2["漂移偵測<br/>抓到不一致"] --> B3["改回來<br/>IN_SYNC"]
  end
```

| | Change Set 變更集 | Drift Detection 漂移偵測 |
| --- | --- | --- |
| 什麼時候用 | 修改**之前** | 上線**之後** |
| 回答的問題 | 這次會動到什麼？會不會重建？ | 現在的設定和範本一樣嗎？ |
| 比對的對象 | 新範本和目前的堆疊 | 堆疊的範本和實際的資源 |
| 會不會改資源 | 按下執行才會 | 不會，只回報差異 |

## 變更集：開啟 S3 版本控制

### 1. 建立變更集

**為什麼要做：**有些屬性一改，CloudFormation 會把舊資源刪掉重建，例如改儲存貯體的名稱。先預覽才不會不小心把線上資料弄不見。

1. 進入 course-site-stack → 堆疊動作 → 建立變更集。
2. 取代範本，上傳 `v1_versioning.yaml`，它比原本多了開啟版本控制的設定：

```yaml /Enabled/
VersioningConfiguration:
  Status: Enabled
```

3. 變更集命名 `cs-enable-versioning`。

### 2. 看懂預覽

| 欄位 | 這次應該看到 | 意思 |
| --- | --- | --- |
| 動作 | Modify | 修改現有資源（另外還有 Add 新增、Remove 移除） |
| 邏輯 ID | PhotoBucket | 只動到儲存貯體 |
| 取代 | **False** | 原地修改，不會刪掉重建 |

最要看的是**取代**。如果是 True，就要先停下來想資料怎麼辦。

### 3. 執行變更集

**為什麼要做：**變更集只是預覽，按下「執行變更集」才會真的套用。

確認沒問題就執行，等堆疊狀態變成 **UPDATE_COMPLETE**，講義實測約 32 秒。

## 漂移偵測：抓出手動偷改

**漂移（Drift）** 是實際的設定和範本寫的不一樣，通常是有人直接在主控台改了。放著不管，範本就不再可信，下次更新也可能出現意外。

### 4. 故意在 S3 手動改掉

**為什麼要做：**模擬有人繞過範本改設定，看抓不抓得到。

搜尋 S3 → 打開堆疊建的儲存貯體 → 屬性 → 儲存貯體版本控制 → 編輯，改成**暫停**並儲存。

### 5. 偵測漂移

回到堆疊 → 堆疊動作 → 偵測漂移，大約 15 秒後檢視結果，點進 PhotoBucket 看差異：

![[cfn-drift-modified.png|資源漂移狀態 MODIFIED，差異 1 筆（帳號 ID 已遮蔽）]]

| 屬性 | 變更 | 預期值（範本） | 目前值（實際） |
| --- | --- | --- | --- |
| `VersioningConfiguration.Status` | NOT_EQUAL | Enabled | Suspended |

單一資源被改過會顯示 **MODIFIED**，整個堆疊則顯示 **DRIFTED**。不只知道「有人改過」，還直接指出是哪一個屬性、原本應該是什麼。想知道**是誰改的**，就要接著查 [[文章/AWS/2026-12-21 稽核與事件調查|CloudTrail]]。

### 6. 還原，再測一次

**為什麼要做：**漂移偵測只負責回報，不會自動改回來。

到 S3 把版本控制改回**啟用**，再偵測一次漂移：

![[cfn-drift-in-sync.png|改回啟用後，資源漂移狀態回到 IN_SYNC]]

如果手動改的才是對的，就反過來把範本改成一樣，再用變更集更新。重點是最後兩邊要一致。

## 我的結果

- 手動暫停版本控制後，PhotoBucket 的漂移狀態是 **MODIFIED**，差異 1 筆：`VersioningConfiguration.Status`：預期 Enabled，實際 Suspended。
- 預期值是 Enabled，代表開啟版本控制的新範本已經套用到堆疊上。
- 改回啟用後重新偵測，狀態 **IN_SYNC**，差異 0 筆。

## 延伸閱讀

- [[文章/AWS/2026-12-24 CloudFormation 第一次部署|上一篇：第一次部署]]
- [[文章/AWS/2026-12-21 稽核與事件調查|稽核與事件調查]]：CloudTrail 查誰改的，AWS Config 記錄設定歷史
- [[文章/AWS/2026-12-21 S3 儲存貯體|S3 儲存貯體]]
