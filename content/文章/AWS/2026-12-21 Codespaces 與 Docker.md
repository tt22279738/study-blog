---
title: Codespaces 與 Docker
date: 2026-12-21
description: 從公司 GitHub 倉庫開一個 Codespaces 雲端開發環境，用 git log 看修改紀錄，再用 Docker 把課程網站包成容器跑起來，看完刪掉 Codespace
tags: [AWS, 雲端, Docker]
---

工程師把課程網站放在公司的 GitHub。上雲之前，先在雲端開發環境裡把網站跑起來看看。

## 1. 網站倉庫裡有什麼

**為什麼要做：**上雲之前要先知道要搬的是什麼：網站本身、怎麼包成容器（Dockerfile）、資料放哪裡（courses.json），後面才知道哪些放 EC2、哪些放 S3。

| 檔案 | 作用 |
| --- | --- |
| 網頁、網頁伺服器設定 | 網站本身 |
| `Dockerfile` | 用 nginx 映像檔，把網頁和設定複製進去 |
| `courses.json` | 所有課程的梯次和評價，之後更新課程改這裡就好 |
| 部署腳本、README | 部署和說明 |

## 2. 開一個 Codespace

**為什麼要做：**Codespaces 是開在雲端的開發環境，已經裝好 Git 和 Docker，不用在自己電腦上安裝，用完刪掉也不會留下東西。

1. 按綠色的 **Code**，切到 Codespaces，按 **Create codespace on main**。
2. 等一兩分鐘；第一次會問要不要信任資料夾作者，公司自己的倉庫就按信任。
3. 環境開好：左邊是檔案，上面是編輯區，下面是終端機。

## 3. 看誰改了什麼

**為什麼要做：**部署前先確認目前的版本是誰、什麼時候改的，出問題時才知道要找誰、退回哪一版。

```bash
git log
```

每一筆都有作者、時間、改了什麼，最上面是最新的，按 `q` 離開。

## 4. 用 Docker 把網站跑起來

**為什麼要做：**包成容器後，在 Codespace、在 EC2、在任何有 Docker 的地方跑起來都一樣。先在這裡確認能跑，第六章搬到 EC2 時就只是換個地方跑同一個映像檔。

```bash /course-site/ /8080:80/ /./ /# 最後的點不能漏/#c
docker build -t course-site .    # 最後的點不能漏
docker run --rm -p 8080:80 course-site
```

| 參數 | 意思 |
| --- | --- |
| `-t course-site` | 映像檔取名 course-site |
| `.` | 用目前資料夾的 Dockerfile 來建 |
| `--rm` | 容器停掉後自動刪除 |
| `-p 8080:80` | 環境的 8080 連到容器的 80 |

## 5. 打開網頁，最後刪掉 Codespace

**為什麼要做：**打開網頁確認網站真的正常；用完刪掉 Codespace，是因為它會佔用免費額度，程式本來就在 GitHub，需要時再開就好。

1. 下方「連接埠」分頁，8080 已經自動轉送，按地球圖示開新分頁。
2. 課程列表出來了，網站和容器都正常。照片破圖是正常的：照片不放在程式倉庫，之後放進 S3。
3. 回終端機按 `Ctrl+C` 停掉容器。
4. 到 Codespaces 清單，按三個點 → Delete → 再按 Delete。程式還在 GitHub，下次再開新的就好。

## 我的結果

- `docker build` 出現 FINISHED。
- 預覽頁「AWS 解決方案架構師考證班」顯示梯次表和學員評價，課堂照片破圖。
- 刪除 Codespace 後清單是 0 個。

## 延伸閱讀

- [[文章/AWS/2026-12-21 邀請團隊成員|上一章：邀請團隊成員]]
- [[文章/AWS/2026-12-21 S3 儲存貯體|下一章：S3 儲存貯體]]
- [[文章/DevOps 學習/docker/index|Docker 筆記]]
