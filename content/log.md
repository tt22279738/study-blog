---
title: 整理紀錄
date: 2026-12-14
---

## 2027-01-01

- 「CCNA 題目練習 1」換掉兩題範例，放上第 1 題（native VLAN 不一致），題目和選項用自己的話改寫，圖自己重畫，連到 VLAN 相關筆記，標籤：CCNA、資安網路技術。
- 「資安網路技術」新增子分類「CCNA 題目練習」，題目可以點選作答，翻譯和答案分開隱藏，看答案後才有解析，標籤：CCNA（新標籤）、資安網路技術。作答功能在 `quartz/components/Quiz.ts`。分類頁、選單、首頁加上入口。

## 2026-12-31

- Linux Server：課程架構圖重做手機和平板版面，文章欄寬不夠時改用分組卡片，字級固定不縮小。
- Linux Server：課程架構圖重畫成 SVG（電腦版和手機版各一張，點主機會打開對應的筆記），放在「課程架構與系統母機」和分類頁。
- 資安網路技術：依 Tiffany 要求，刪掉「ACL」裡 13 張顯示不出來的圖片（同樣是 HackMD 的圖），文字沒有改。
- Linux Server：依 9 份講義整理成 10 篇主題筆記（課程架構與系統母機、pfSense、DHCP、DNS 與 BIND、Nginx 與反向代理、fail2ban 與正規表示式、GoAccess、XigmaNAS 與 RAID、LibreNMS、Webmin 與 Clonezilla），Linux Server 分類頁列出全部，選單照上課順序排，首頁加上入口。架構圖自己重畫，講義截圖、密碼、講師資訊不放。講義裡打錯的指令和前後不一致的地方已修正。標籤：Linux、Linux/伺服器（新標籤），加上各主題的標籤。
- 網路概論：依 Tiffany 要求，刪掉 4 篇文章裡 15 張顯示不出來的圖片（HackMD 已不開放讀取），文字沒有改。
- 「RDS」分類加上 [[2026-12-31 RDS 唯讀副本|RDS 唯讀副本]] 和 [[2026-12-31 RDS 清理資源|RDS 清理資源]]：6-1 之後 Tiffany 沒有實作的部分，依課程練習檔案的說明和 AWS 文件整理，文章開頭有註明沒有實作數據，標籤：AWS、雲端、資料庫、AWS/RDS。

## 2026-12-30

- 「RDS」分類加上 [[2026-12-30 RDS 課程總整理|RDS 課程總整理]]：照老師最後的白板重畫，六個主題各連到實作文章，標籤：AWS、雲端、資料庫、AWS/RDS。白板照片不放。
- 「RDS」分類加上三篇：[[2026-12-30 RDS 找出誰擋住誰|RDS 找出誰擋住誰]]（單元 4-2）、[[2026-12-30 RDS 誤刪還原與切換|RDS 誤刪還原與切換]]（單元 5-1、5-2）、[[2026-12-30 RDS 平常基準值與壓測|RDS 平常基準值與壓測]]（單元 6-1），標籤：AWS、雲端、資料庫、AWS/RDS、AWS/CloudWatch。依 Tiffany 的實作紀錄整理，沒有放截圖。帳號 ID、資源 ID、端點 ID、密碼不寫。分類頁進度表更新到 6-1。
- 新增「小遊戲」分類（和 AWS、Linux 同一層）：VPC 大樓闖關從 AWS 移過來，舊網址會轉到新的；新增 [[文章/小遊戲/2026-12-30 VLAN 接線員|VLAN 接線員]]、[[文章/小遊戲/2026-12-30 容器急診室|容器急診室]]、[[文章/小遊戲/2026-12-30 搶救資料庫|搶救資料庫]]，標籤：小遊戲（新標籤）加上各主題原有標籤。遊戲本體在 `quartz/static/`。選單、首頁、相關筆記的延伸閱讀加上入口。
- [[文章/小遊戲/2026-12-30 VPC 大樓闖關|VPC 大樓闖關]] 加上「封包流程」：記下每個封包經過的每一站和判斷結果，每關保留最近 10 次送出的紀錄。
- [[文章/小遊戲/2026-12-30 VPC 大樓闖關|VPC 大樓闖關]] 手機改用新介面（場景固定在上方、按鈕固定在底部，文章裡先顯示封面），電腦維持原介面。第 4 關加上「沒用到的 443 要關著」檢查，失敗會說明原因。
- AWS 加上互動小遊戲 [[文章/小遊戲/2026-12-30 VPC 大樓闖關|VPC 大樓闖關]]（8 關，內容取自 AWS 筆記），標籤：AWS、雲端、AWS/VPC。遊戲本體是 `quartz/static/vpc-game/index.html`。AWS 分類首頁、選單、VPC 筆記的延伸閱讀加上入口。
- 依 Tiffany 要求，把上課期間問過的觀念問題（63 題）放到對應的 27 篇文章下面，統一叫「觀念問答」，原本的內容沒有改。她標記不放的題目沒有放。S3 單一物件上限、swap 上升原因等有更新的地方，在問答裡補充說明。
- 「RDS」分類加上 [[2026-12-30 RDS 找出慢查詢與索引|RDS 找出慢查詢與索引]]（單元 4-1），標籤：AWS、雲端、資料庫、AWS/RDS。數字用 Tiffany 實際量到的，每個指令和結果欄位都加白話說明。截圖只裁出圖表和終端機，帳號 ID 和名字沒有放。分類頁進度表更新到 4-1。
- 「RDS」分類加上 [[2026-12-30 RDS 搬資料上雲|RDS 搬資料上雲]]（單元 2-1、2-2）和 [[2026-12-30 RDS 權限與 IAM 驗證|RDS 權限與 IAM 驗證]]（單元 3-1、3-2，含記憶體監控），標籤：AWS、雲端、資料庫、資安、AWS/RDS。結果用 Tiffany 實際做到的，帳號 ID、ARN、資源 ID、端點 ID 不寫。分類頁進度表更新到 3-2。
- AWS 新增子分類「RDS」，放兩篇：[[2026-12-30 RDS 觀念總覽|RDS 觀念總覽]]（老師的白板，圖自己重畫，照片不放，看不清楚的字不放）和 [[2026-12-30 RDS 建立與安全群組|RDS 建立與安全群組]]（單元 1-1、1-2，依 Tiffany 的實作結果整理），標籤：AWS、雲端、資料庫、AWS/RDS（新標籤）。截圖只裁出需要的部分，端點 ID 遮掉，帳號 ID 和名字沒有放。AWS 分類首頁、選單、學習歷程加上入口。
- 新增「自主學習」分類（和 AWS、Linux 同一層），放課堂之外自己學的筆記，第一個主題是 MySQL。左側選單排在 AWS 後面，首頁也加上一行。
- 「自主學習」分類加上 [[2026-12-30 MySQL 安裝、登入與查看資料庫|MySQL 安裝、登入與查看資料庫]]，標籤：資料庫、MySQL（新標籤）。圖片用 Tiffany 提供的截圖，登入那張把密碼欄蓋掉。

## 2026-12-28

- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 課程總覽|PostgreSQL 課程總覽]]：老師的 8 步總覽白板，圖自己重畫，照片不放。每一步連到對應的筆記，另外說明 .dockerignore、`-v` 的兩種意思、RDS 的 IAM Auth 和 Point In Time。標籤：DevOps、資料庫、AWS。
- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 找出最拖累的查詢|PostgreSQL 找出最拖累的查詢]]（單元 6-2），標籤：DevOps、資料庫。數字用 Tiffany 實際量到的，每個指令都加說明。Codespace 網址不寫。分類頁進度表更新到單元六完成。
- 依 Tiffany 要求，「資料庫」七篇 PostgreSQL 筆記在指令下面加上白話說明（BEGIN／COMMIT／ROLLBACK、ANALYZE 和 EXPLAIN ANALYZE 的差別、GRANT、pg_dump、pg_restore、pgbench、psql 參數等），原本的內容沒有改。
- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 找出誰擋住誰|PostgreSQL 找出誰擋住誰]]（單元 6-1），標籤：DevOps、資料庫。結果用 Tiffany 實際查到的，連線編號前後不同是因為做了兩次，有寫明。取消查詢和中斷連線的比較、交易閒置逾時是講義以外的補充。Codespace 網址不寫。分類頁進度表更新到 6-1。
- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 備份與還原|PostgreSQL 備份與還原]]（單元 5-1）和 [[2026-12-28 PostgreSQL 換一座資料庫還原|PostgreSQL 換一座資料庫還原]]（單元 5-2），標籤：DevOps、資料庫。筆數用 Tiffany 實際查到的，ANALYZE 前後的速度是講義的數字。密碼和 Codespace 網址不寫。分類頁進度表更新到單元五完成。
- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 索引的代價|PostgreSQL 索引的代價]]（單元 4-2），標籤：DevOps、資料庫。數字用 Tiffany 實際量到的，CONCURRENTLY 那一步沒有截圖，寫明以講義為準。分類頁進度表更新到單元四完成。
- 「資料庫」分類加上 [[2026-12-28 PostgreSQL 應用程式帳號與權限|PostgreSQL 應用程式帳號與權限]]（單元 3-2）和 [[2026-12-28 PostgreSQL 用索引加快查詢|PostgreSQL 用索引加快查詢]]（單元 4-1），標籤：DevOps、資料庫、資安。數字用 Tiffany 實際量到的，沒有截圖的步驟寫明是照講義。密碼和 Codespace 網址不寫。分類頁進度表更新到 4-1。
- 「PostgreSQL 架設、連線與資料保存」加上老師的兩張白板（搭建與 volume、客戶端與伺服器端、SQL CRUD 與交易），圖自己重畫，照片不放。
- DevOps 學習新增子分類「資料庫」和 [[2026-12-28 PostgreSQL 架設、連線與資料保存|PostgreSQL 架設、連線與資料保存]]（依講義 1-1 到 3-1 和 Tiffany 的實作結果整理），標籤：DevOps、資料庫、Docker。分類頁放課程進度表，之後的單元接在後面。密碼不寫。DevOps 分類首頁、選單、學習歷程加上入口。
- DevOps 學習新增子分類「多人協作」和 [[2026-12-28 多人協作紀錄|多人協作紀錄]]（依看板紀錄檔、講義整理），標籤：DevOps、Git、Docker、CI-CD。組員改用代號，repo、Docker Hub 帳號、EC2 網址不寫。DevOps 分類首頁、選單、學習歷程加上入口。
- DevOps 學習新增子分類「資安檢查」和 [[2026-12-28 Trivy 上線前資安檢查|Trivy 上線前資安檢查]]（依講義和 Tiffany 的實作結果整理），標籤：DevOps、資安、Docker。DevOps 分類首頁、選單、學習歷程加上入口。

## 2026-12-24

- AWS 加上 CloudFormation 兩篇（依講義單元一、二和 Tiffany 的實作結果整理）：[[文章/AWS/2026-12-24 CloudFormation 第一次部署|第一次部署]]、[[文章/AWS/2026-12-24 CloudFormation 變更集與漂移偵測|變更集與漂移偵測]]，標籤：AWS、雲端、AWS/CloudFormation。截圖只裁出資源圖和漂移結果，帳號 ID 沒有放。分類首頁、選單、學習歷程加上入口。

## 2026-12-21

- AWS「課程總覽」的白板換成連同 Git 的完整版：左半加上本機 add／commit、push、分支與 PR、pull 衝突、測試後部署、Prometheus 圖表；延伸閱讀連到 Git、PR、Prometheus 筆記。
- AWS 新增「課程總覽」：Tiffany 自己寫的十步流程，每步對應的服務、為什麼要做、章節連結；分類首頁加上入口。
- 第九章「稽核與事件調查」加上「補充：AWS Config」：設定歷史、Config Rules、Remediation，和 CloudTrail 的比較表，以及計費提醒。
- 第八章「Log 監控」最前面加上老師的白板：CloudWatch 監控架構（Agent → Metric → Alarm（SNS 通知／Event 自動化）＋ Dashboard，事件驅動架構），圖自己重畫；另加「裝 Agent 有沒有資安風險」一段。
- 漢堡選單改成自動展開目前這篇所在的分類（含子分類），其他分類維持收合。
- 第六章「部署到 EC2」的開機腳本改成放完整腳本，分 5 段逐行解說（set -euxo pipefail、dnf／systemctl、git clone、sync-photos.sh 與 IAM 角色、docker build／run 參數）。
- AWS 加上第十章「課程收尾」：刪除順序與每一步為什麼要做，路線圖十章全部完成。第六章「部署到 EC2」加上老師的完整 EC2 白板（外部／內部 IP 與 DMZ、Key Pair、AMI 來源與 User Data、Metadata、租賃方式、規格、EBS 與 Instance Store、Tag 的權限與帳務），圖自己重畫，左下角潦草的部分不放。
- 修正流程圖右上角的放大按鈕和 +／− 縮放按鈕疊在一起的問題：縮放按鈕移到放大按鈕左邊（全站的流程圖一起生效）。
- AWS 加上第七到九章：資源監控（SNS、CPU 與狀態檢查警示、Synthetics 金絲雀）、Log 監控（CloudWatch 代理程式、日誌群組、Logs Insights、錯誤數警示，含測試資料選錯的踩坑）、稽核與事件調查（金絲雀 → Logs Insights → AWS assistant → CloudTrail，含查詢屬性選錯的踩坑）。依 Tiffany 要求，第一到九章每個步驟都加上「為什麼要做」，第六章補上 IAM Role 的說明（角色和存取金鑰的比較、信任政策與許可政策）。路線圖 7–9 標成已完成。標籤：AWS、雲端、AWS/CloudWatch、AWS/CloudTrail。
- 部署到 EC2 最前面加上老師的白板「EC2 的名詞」：一般虛擬化和 Instance、Tag、EBS、AMI、Marketplace、ENI、Security Group、Key Pair 對照，並對照 VMware，圖自己重畫。
- VPC 與安全群組加上老師第二張白板「VPC 怎麼跟外面串接」：請求路徑，以及 VPC Flow Logs、NACL、NAT Gateway、VPC Endpoint、VPC Peering、VPC 共享（AWS RAM）的比較表，圖自己重畫（右下角兩個小圖依 Tiffany 要求不放）。依完整照片把 Peering 和共享改成老師標的英文名稱 VPC peering connection、VPC sharing。
- VPC 與安全群組在第二張白板後補「VPC Peering Connection」：建立步驟、網段不能重疊、不能遞移、Transit Gateway，用點對點專線與靜態路由類比。
- 新增 AWS 分類（課程 12/17 起，選單排在 DevOps 學習後面）：依「企業新事業部上雲」主控台實作講義和 Tiffany 的實作結果，整理第一到五章成 5 篇：建立專案與預算、邀請團隊成員、Codespaces 與 Docker、S3 儲存貯體、VPC 與安全群組（VPC 架構圖自己用 SVG 畫）。帳號 ID、信箱、資源 ID 不寫，講義截圖不放。首頁學習歷程加上 12/17 起 Amazon AWS。標籤：AWS、雲端、Docker、AWS/S3、AWS/VPC。
- AWS 加上第六章「部署到 EC2」（IAM 角色、開機腳本、Instance Connect，Brave 自動轉 https 連不上的踩坑），S3 儲存貯體加上白板筆記段落（Bucket 建立時要決定的事、檔案大小、三種加密、儲存類別與成本，兩張白板的圖都自己重畫）。分類首頁路線圖第 6 章標成已完成。標籤：AWS、雲端、AWS/EC2。
- VPC 與安全群組加上「VPC 觀念」段落：VPC、CIDR 與子網路切法、公有和私有子網路（路由表）、IGW、一個 AZ 還是兩個 AZ（依老師說法，實務一般偏好一個 AZ）、自動指派公有 IP、安全群組和網路 ACL，用網路課的 VLAN、路由、ACL、NAT 類比，並連到資安網路技術的筆記。
- VPC 觀念最前面加上老師的白板筆記「VPC 網路設定的核心名詞」：大樓比喻（VPC、Subnet、IGW、SG、EC2）、Route Table 與 NACL、從網際網路到 EC2 的流量路徑，圖自己重畫。

## 2026-12-20

- 新增 VMware 分類（課程日期 10/12–16，選單排在網路封包分析實務後面、Linux 前面）：依 7 份講義整理成 9 篇筆記，虛擬化概念、Workstation 網路模式、雙層虛擬化、實驗環境 AD 與 DNS、ESXi 與 vCenter、標準交換器、儲存與 iSCSI、vMotion、ESXi 7 與 vCSA 部署。實驗架構圖自己用 SVG 畫，講義截圖與投影片不放，密碼與講師資訊不寫。首頁學習歷程加上 10/12–16 VMware。標籤：VMware、虛擬化。
- VMware 加上「VMware 手寫筆記」：依 Tiffany 的 5 頁手寫筆記重製成文字、表格和自己畫的圖（雙層虛擬化資料中心、Workstation 虛擬網路、DNS 正反向區域）。
- LAB流程第二篇「設定 VLAN」：拓樸用自己畫的 SVG（VLAN 分色），整理成 VLAN 規劃、第一階段同 VLAN 互通、加入 VLAN 14、第二階段 Inter-VLAN routing；講義投影片截圖不放，改寫成文字與表格。標籤：資安網路技術、LAB。指令的重點（<>、IP 與遮罩、add 等）改成綠色字標出（全站程式碼標記都改成換字色，不用底色）。
- 程式碼區塊超過 9 行時行號欄加寬，修正兩位數行號折行的問題（全站）。

## 2026-12-19

- 資安網路技術底下新增子分類「LAB流程」，第一篇「未設 VLAN」：整理成拓樸、流程、驗證，拓樸圖自己用 SVG 畫（不用講義圖）。標籤：資安網路技術、LAB。
- 首頁學習歷程加上 11/2–6 Linux Base、11/9–12 Shell Script 兩行；選單裡 Linux 分類依上課日期移到資安網路技術前面。
- 漢堡目錄樣式：層級引導線改淡綠色、資料夾標題粗體、文章前加小圓點、目前所在頁面亮綠色標示、最下方的整理紀錄與關於我用分隔線隔開；分類預設全部收合（只留「文章」展開）；Linux 筆記標題前的編號拿掉。
- Shell Script：放上 Tiffany 的作業，依單元分成 2-1、2-2、3-1、3-2 四篇共 12 題，每題整理成題目、思路、程式、執行結果，程式碼只做小修（鞋碼找不到的判斷、成績單變數大小寫與 shebang、學生輸入折行、BMI 輸出文字、密碼產生器補 shebang）；3-1-14 截圖裡的身分證字號已遮住。標籤：Linux、Linux/Shell。

- Shell Script：依 6 份講義整理成 6 篇主題筆記（bash 與操作環境、輸入輸出與引號、變數與陣列、判斷與迴圈、函式與參數、常用指令與排程），Shell Script 分類頁列出全部，選單照上課順序排。標籤：Linux、Linux/Shell。

- Linux Base：依 19 份講義整理成 14 篇主題筆記（簡介與環境、終端機與基本指令、轉向與管線、vim 與網路設定、套件安裝、四種權限、帳號與群組、磁碟與 LVM、開機與 systemd、日誌與程序、PAM 與 Shell、網路工具、排程與同步、SSH／時間同步／NFS），Linux Base 分類頁列出全部，選單照上課順序排。標籤：Linux，加上 Linux/基礎、Linux/網路、Linux/套件、Linux/權限、Linux/帳號、Linux/磁碟、Linux/系統、Linux/服務。
- 新增分類「Linux」，底下有 Linux Base、Shell Script、Linux Server、Kali Linux 四個子分類。

## 2026-12-18

- 首頁「學習歷程」的 DevOps 九行合併成一行，連到課程總覽和三個分類頁。

- [[2026-12-18 Prometheus 監控實作|Prometheus 監控實作]]：拿掉講義動作編號，加入 5 張 Prometheus 截圖。

- 新增 [[2026-12-18 Prometheus 監控實作|Prometheus 監控實作]]（監控與告警），標籤：DevOps、監控、Docker；和 Prometheus 介紹互連。

- 新增分類「監控與告警」與 [[2026-12-18 Prometheus 介紹|Prometheus 介紹]]，標籤：DevOps、監控；課程總覽「接下來」加上連結。

- 新增 [[2026-12-18 Dockerfile 與 compose 語法|Dockerfile 與 compose 語法]]（Docker 分類，單元五），標籤：DevOps、Docker。
- 新增 [[2026-12-18 DevOps 課程總覽|DevOps 課程總覽]]（DevOps 學習），標籤：DevOps、Git、Docker、CI-CD。

## 2026-12-17

- 新增 [[2026-12-17 Docker 程式檔逐行解說|Docker 程式檔逐行解說]]（Docker 分類），標籤：DevOps、Docker、CI-CD。
- 網站標題拿掉亂碼 hover 效果（保留綠光、游標、按下效果）。

- 新增 [[2026-12-17 Docker 總結：專案從建立到容器運行|Docker 總結：專案從建立到容器運行]]（Docker 分類），附自己畫的五階段圖（深色＋淺色），標籤：DevOps、Docker、CI-CD。
- 網站標題加上 hover 效果（亂碼解碼、綠光、閃爍游標）和按下效果。

- 新增圖片點開放大：點圖填滿畫面，再點看原尺寸，點背景、× 或 Esc 關閉。

- 新增 [[2026-12-17 用 GitHub Actions 自動推上 Docker Hub|用 GitHub Actions 自動推上 Docker Hub]]（Docker 分類），附自己畫的流程圖（深色＋淺色），標籤：DevOps、Docker、CI-CD；加進 Docker 分類頁、DevOps 主題四、學習歷程 12/17。

- Docker 總覽圖加上白底版（docker-overview-light.png），切換成淺色外觀時自動換圖。

- 修正漢堡選單：頁面往下捲後打開選單，漢堡會被捲到畫面外（捲動鎖定改成只鎖 html，不鎖 body）。

- [[2026-12-17 Docker 容器指令實作|Docker 容器指令實作]] 最上面加上自己畫的 Docker 九個動作總覽圖（docker-overview.png）。

- 發布 Tiffany 在 Obsidian 修改的 [[2026-12-17 Docker 容器指令實作|Docker 容器指令實作]]（錯誤表刪掉三列）。

- 新增 DevOps 筆記兩篇（主題四）：[[2026-12-17 Git 多人協作與 Docker 應用封裝|Git 多人協作與 Docker 應用封裝]]（課堂白板整理，對照原始照片修正）、[[2026-12-17 Docker 容器指令實作|Docker 容器指令實作]]（講義 1-1 到 4-2 實作與錯誤整理），標籤：DevOps、Git、CI-CD、Docker；學習歷程加上 12/17。
- 資料夾調整（Tiffany 在 Obsidian 整理）：DevOps 學習原本的九篇移進「blog架設觀念」，今天兩篇放進新子分類「Docker」（新增分類頁）。

## 2026-12-16
- 網站外觀：首頁標題改成打字機效果（逐字打出、閃爍方塊游標，開機畫面跑完才開始）；搜尋改成終端機視窗風格（標題列、$ grep -i 提示、等寬字結果清單）。
- 網站外觀：新增開機畫面，每次瀏覽第一次進站跑約 3.5 秒的終端機開機訊息，可點擊或按鍵略過，減少動態效果時不顯示。
- 新增分類「網路封包分析實務」七篇筆記（依講義整理）：Wireshark 與封包擷取、封包過濾、Ping 與 ARP、DNS 與 UDP、FTP 與 TCP、HTTP、封包實作與發送，標籤：網路封包分析實務；學習歷程加上 10/8、19。
- 新增分類「資安網路技術」七篇筆記（Discord／HackMD 筆記加講義潤稿）：IOS 基本操作、Switch、VLAN 與 Trunk、路由基礎、OSPF、ACL、NAT，原始筆記放在子分類「原始筆記」，標籤：資安網路技術；學習歷程加上 12/7–11。
- 網站外觀：漢堡分類依上課日期排序；標籤字放大改用黑體、文章列表標籤橫排；滑鼠綠色亂碼特效；修正資料夾頁文章列表點不到；首頁拿掉分類清單；目錄字放大；手機與平板排版、手機切換外觀不卡。


- 網站外觀：配色改成科技風（終端機綠、網格背景、日期與標籤用等寬字）；淺色模式摘要與日期加深；首頁最新文章整個區塊可點進文章、tag 可單獨點；標籤移到文章標題下日期那一行右邊，拿掉文章資訊；目錄常駐展開、無底色、太長出現捲軸；漢堡分類展開收合改成滑動效果。

- 網站外觀：文章資訊移到目錄上面；文章資訊、目錄、漢堡分類改成滑順下拉；文章資訊箭頭改成跟目錄同款，數字靠右對齊、展開時隱藏；兩個標題字調整、點擊不再出現外框；漢堡分類列變細、hover 底色變淡。

- 新增網路概論筆記三篇（Tiffany 上傳，原樣放入，只補 date）：[[文章/網路概論/OSI|OSI]]、[[文章/網路概論/Ethernet|Ethernet]]、[[文章/網路概論/IP,TCP,UDP|IP,TCP,UDP]]；網路概論分類頁加上目錄。網站外觀：漢堡目錄改成短標題並照學習順序排、修正時間軸圓點穿過漢堡抽屜、HackMD 的 ++底線++ 顯示成底線。
- 新增 DevOps 學習筆記五篇（照「打造會自動上線的學習部落格」階段分篇）：[[2026-12-16 本機版控與安全撤回|本機版控與安全撤回]]、[[2026-12-16 推上 GitHub 與雲端同步|推上 GitHub 與雲端同步]]、[[2026-12-16 GitHub Actions 自動部署與看 Log 除錯|GitHub Actions 自動部署與看 Log 除錯]]、[[2026-12-16 加上 test 關卡防止漏寫的文章上線|加上 test 關卡防止漏寫的文章上線]]、[[2026-12-16 團隊協作與合併衝突|團隊協作與合併衝突]]，標籤：DevOps、Git、CI-CD。Branch 與 PR、敏感檔案補救兩篇補上延伸閱讀連結；DevOps 學習分類頁加上階段目錄。
- 儲存庫改名為 study-blog（符合課程說明），網站網址改成 https://tt22279738.github.io/study-blog/ 。
- 網站外觀：整體改成部落格風格（標題用明體、首頁漸層大標與膠囊分類按鈕、最新文章加摘要、文章頁標題區與行距、頁尾標語）；首頁新增「學習歷程」時間軸；修正手機上展開漢堡時網站標題被擠成多行。
- 網站外觀：「文章資訊」卡片移到左側目錄下面並改成跟目錄一樣的風格（中文欄位名、標籤加 #）；全站連結加上 hover 底線與按下效果；修正標籤 hover 殘影。
- 新增文章 [[2026-12-16 不小心推出敏感檔案的補救|不小心推出敏感檔案的補救]]（DevOps 學習，主題三），標籤：DevOps、Git、資安。
- 網站外觀：中間文章區滿版並加寬左右留白、關係圖譜改成右上角按鈕的小窗、反向連結移到文章最後、最新文章改成細線分隔、加上各種 hover 效果、右下角回到最上層按鈕、切換外觀的旋轉漸變圖示與整頁上下刷過轉場。
- 新增文章 [[2026-12-16 Branch 與 PR 學習歷程|Branch 與 PR 學習歷程]]（DevOps 學習，主題三），標籤：DevOps、Git。
- 分類「blog架設觀念」移到「DevOps 學習」底下，成為子分類。
- 網站外觀：左側分類改成漢堡選單、目錄移到左側並美化、搜尋列移到右上角。

## 2026-12-14

- 刪除文章「部落格開張」；概念頁（Obsidian、Quartz、Git、GitHub Actions、GitHub Pages）合併成一份筆記 [[部落格架設觀念整理]]，放在新分類「blog架設觀念」。
- 新增分類「網路概論」與筆記 [[Introduction]]（原樣貼上）。
- 新增文章 [[2026-12-14 Git 使用指令與概念|Git 使用指令與概念]]。
- 新增分類「DevOps 學習」與文章 [[2026-12-14 用 Obsidian + Quartz + GitHub Pages 架部落格|用 Obsidian + Quartz + GitHub Pages 架部落格]]。
- 建立部落格。
