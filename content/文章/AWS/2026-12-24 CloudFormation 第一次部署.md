---
title: CloudFormation 第一次部署
date: 2026-12-24
description: 用一份 YAML 範本一次建出 S3 和 VPC：看懂 Parameters、Resources、Outputs 和 !Ref、!Sub，建立堆疊、追蹤事件，再用 Template studio 核對 10 項資源
tags: [AWS, 雲端, AWS/CloudFormation]
---

前面十章都是在主控台一個一個點出來的。這一章改用 **CloudFormation**：把要建的東西寫成一份 YAML 範本，交給 AWS 一次建好。這種做法叫 **IaC**（Infrastructure as Code，用程式碼管理基礎設施）。

## 為什麼要從手動點擊改成範本

| | 主控台手動點 | CloudFormation 範本 |
| --- | --- | --- |
| 重做一次 | 每一步重點，容易漏設 | 同一份範本再跑一次 |
| 知道改了什麼 | 靠記憶或查 CloudTrail | 範本放進 Git，看得到每次差異 |
| 刪除 | 自己記得相依順序 | 刪掉堆疊，AWS 照順序清 |
| 中途失敗 | 留下做到一半的資源 | 預設會自動復原，不留半套 |

第十章收尾時要自己排刪除順序，就是手動做的代價。

## 名詞

| 名詞 | 意思 |
| --- | --- |
| **Template** 範本 | 規格書，用 YAML 或 JSON 寫「我要什麼」 |
| **Stack** 堆疊 | 照範本建出來的一整組資源，一起建、一起改、一起刪 |
| **Event** 事件 | 建立過程的逐筆紀錄，失敗時從這裡看原因 |
| **Outputs** 輸出 | 建好之後把重要的 ID 整理出來給人看 |
| **Template studio** 範本工作室 | 把範本畫成資源圖，用來核對架構 |

## 這次要建的架構

```mermaid
flowchart LR
  T["範本<br/>v1_s3_vpc.yaml"] -- "建立堆疊" --> S
  subgraph S["堆疊 course-site-stack"]
    subgraph V["AppVPC 10.0.0.0/16"]
      PUB["PublicSubnet<br/>10.0.1.0/24"]
      PRI["PrivateSubnet<br/>10.0.2.0/24"]
      SG["WebSecurityGroup<br/>開放 80"]
    end
    IGW["InternetGateway"]
    B["PhotoBucket（S3）<br/>在 VPC 外面"]
  end
  PUB <--> IGW
  IGW <--> NET["網際網路"]
```

公有子網路的路由表有一條預設路由指到 InternetGateway，私有子網路沒有，差別和[[文章/AWS/2026-12-21 VPC 與安全群組|第五章]]手動建的一樣。S3 不在 VPC 裡，是獨立的服務。

## 實作步驟

### 1. 選區域，進入 CloudFormation

**為什麼要做：**堆疊是跟著區域走的，建在哪個區域就只能在那個區域看到。

右上角確認區域，搜尋 CloudFormation 進入服務。講義用東京 ap-northeast-1，我是建在**雪梨 ap-southeast-2**，步驟一樣。

### 2. 看懂範本的核心語法

**為什麼要做：**先知道範本在說什麼，之後改設定才知道要改哪裡。

| 語法 | 做什麼 | 這次用在哪 |
| --- | --- | --- |
| `Parameters` | 建立時可以填的值，同一份範本能重複用 | `ProjectName`，預設 course-site |
| `Resources` | 真正要建的資源 | S3、VPC、子網路等 10 項 |
| `!Ref` | 引用參數或別的資源 | 子網路用 `!Ref AppVPC` 放進同一個 VPC |
| `!Sub` | 把變數塞進字串 | 儲存貯體名稱帶入帳號 ID，避免全球撞名 |
| `Outputs` | 列出建好的 ID | VPC、子網路、安全群組的 ID 和儲存貯體名稱 |

以儲存貯體為例，寫法大概像這樣（示意，不是完整範本）：

```yaml /!Sub/ /!Ref/
Resources:
  PhotoBucket:
    Type: AWS::S3::Bucket
    Properties:
      BucketName: !Sub "${ProjectName}-photos-${AWS::AccountId}"
      Tags:
        - Key: Project
          Value: !Ref ProjectName
```

> [!warning] 儲存貯體名稱裡有帳號 ID
> `${AWS::AccountId}` 會換成 12 碼帳號 ID，所以截圖或貼名稱出去之前要先遮掉。

### 3. 建立堆疊，上傳範本

**為什麼要做：**這一步才是把規格書交給 AWS 照著建。

1. 建立堆疊 → **使用新資源（標準）**。
2. 選「上傳範本檔案」，傳入 `v1_s3_vpc.yaml`。
3. 堆疊名稱填 `course-site-stack`，參數 ProjectName 維持 `course-site`。
4. 一路下一步，最後送出。

### 4. 追蹤事件和輸出

**為什麼要做：**資源有相依關係，會一個接一個建。「事件」分頁看得到現在建到哪、哪一個失敗。

「事件」會一筆一筆出現，等堆疊狀態變成 **CREATE_COMPLETE** 就是全部建好，講義實測約 62 秒。接著到「輸出」分頁看 `PhotoBucketName`、`VpcId`、`PublicSubnetId`、`WebSecurityGroupId`，之後要用這些資源就不用一個一個服務去找 ID。

### 5. 用 Template studio 核對

**為什麼要做：**YAML 看不出全貌，畫成圖可以一眼確認有沒有少建、有沒有連錯。

切到「範本」分頁 → **在範本工作室中開啟** → 選「畫布」。

![[cfn-template-studio.png|我的 Template studio 畫布：10 項資源和它們的連線]]

| 資源 | 用途 |
| --- | --- |
| PhotoBucket | 放照片的 S3 儲存貯體 |
| AppVPC | 自己的網路 |
| PublicSubnet、PrivateSubnet | 公有和私有子網路 |
| InternetGateway | 通往網際網路的門 |
| VPCGatewayAttachment | 把門裝到 VPC 上 |
| PublicRouteTable | 公有子網路用的路由表 |
| PublicDefaultRoute | 預設路由，往外的流量走 InternetGateway |
| PublicSubnetRouteTableAssociation | 把路由表套用到公有子網路 |
| WebSecurityGroup | 網站用的安全群組 |

在主控台用精靈建 VPC 時，「裝上閘道」「套用路由表」這些動作是精靈代勞的；寫成範本才會看到它們各自是一項資源。

## 我的結果

- 堆疊 course-site-stack 建在雪梨，狀態 **CREATE_COMPLETE**。
- 描述是 Course site foundation (S3 + VPC)，建立時間 2026-12-24 17:32:28。
- Template studio 畫布上 10 項資源都在，連線和架構圖一致。

## 觀念問答

**Q：CloudFormation 是什麼？**

把要建的 AWS 資源寫成檔案，由 AWS 照著建。好處是可以重複建、可以放進 Git、不怕漏步驟。

**Q：一個功能一個 yaml，還是全部放一個檔？**

看「多久改一次」和「誰負責」來拆，例如網路、資料、應用、監控各一份，再用 Export 和 `ImportValue` 傳值。小練習放一個檔就好。

這個拆法和 [AWS 官方建議](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/best-practices.html)一致。另外，一份範本[最多 500 個資源](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/cloudformation-limits.html)。

## 延伸閱讀

- [[文章/AWS/2026-12-24 CloudFormation 變更集與漂移偵測|下一篇：變更集與漂移偵測]]
- [[文章/AWS/2026-12-21 VPC 與安全群組|VPC 與安全群組]]：手動建同樣的網路
- [[文章/AWS/2026-12-21 S3 儲存貯體|S3 儲存貯體]]
