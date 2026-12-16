# 折游社 · Steam 国区黑五史低 100

2026 年黑五回顾与冬促选购指南。站点包含 100 个不同的 Steam AppID、100 张封面、300 张截图和 5 张焦点图。生产站点只需静态托管，无需数据库、密钥或在线代理。

## 本地运行

使用 Node.js 24 和 npm。在仓库根目录运行下面的命令。

```sh
npm ci
npm run dev
```

使用生产版本预览时，运行 `npm run build`，再运行 `npm run preview`，打开终端显示的本机地址。构建产物位于 `dist/`，应通过 HTTP 访问。

## 发布到 GitHub Pages

1. 在 GitHub 创建一个空仓库，确认所用账号和仓库可用 Pages。将本目录作为仓库根目录，包含隐藏目录 `.github/workflows/`。
2. 在仓库的 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。如果空仓库尚未显示此选项，可在首次推送后设置，再重新运行工作流。
3. 在本目录首次连接仓库时执行以下命令。将 OWNER 和 REPO 换成实际账号和仓库名。

```sh
git add .
git commit -m "Build Steam China Black Friday guide"
git branch -M main
git remote add origin https://github.com/OWNER/REPO.git
git push -u origin main
```

4. 在 **Actions → Deploy Steam guide** 查看结果和站点地址。需要手动重试时选择 **Run workflow**。后续向 main 推送将触发重新部署。

[Vite 部署指南](https://vite.dev/guide/static-deploy.html#github-pages)和 [GitHub Pages 工作流说明](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)可用于排查设置。Vite 使用相对资源路径，可用于根域和项目子目录。请勿将 node_modules、.cache 或 dist 提交到源码分支。

## 数据和采价

- [Steamworks 日历](https://partner.steamgames.com/doc/marketing/upcoming_events?l=schinese)列出的主题展示时间换算为北京时间为 2026-11-27 02:00 至 2026-12-01 02:00。黑五档价格均有期间佐证，发行商开始降价的日期可以更早。
- [Anyone Playing](https://anyoneplaying.com/zh-hans/) 的国区降价记录提供降价金额与日期、评价总数和好评率。原始事件可通过 `https://anyoneplaying.com/api/v1/news?locale=zh-Hans&storeCountry=CN&kind=sale&appid=APPID` 查找，匹配 JSON 中的 event。第三方记录可能随时间滚动。
- 国区最低价按 [SteamDB](https://steamdb.info/) 各 App 的 Chinese Yuan 行核对，核对日为 2026-12-12。96 款另有同期 VGTip 折扣清单链接，另 4 款使用当期国区降价事件或 [PDEX](https://www.ailiban.com/learn/steam-compare.html) 每日记录。部分盘点只展示到角，按同一游戏、原价和折扣核对后保留人民币分值。新低标签来源为[当期盘点](https://vgtip.3loumao.org/article/steam-hei-se-xing-qi-wu-da.html)，平史低需有更早同价记录。无法确定首次出现时间时仅写史低。
- 现价来自 Steam 商店 appdetails 的 cc=cn 快照。黑五记录单独保留，历史曲线仅连接可用记录，采样间隔不等。普通折扣、史低和现价均不包含第三方券、激活码或额外 DLC。详情页提供单款游戏来源，日期采用北京时间，早期 SteamStats 图表日期沿用来源。
- `src/games.json` 中金额单位均为分。low 为黑五档史低，saleBase 为当时原价，cut 为当时减免百分比。date 为降价事件，proof 为黑五档佐证日，article 为同期清单。original、price、discount、checked 分别是更新时的原价、售价、减免百分比及采价时间。
- 游戏介绍和 TOP 10 为编辑选评。建议依据现价与黑五档史低比较，达到参考低价时建议入手，有折扣且高出不足 20% 时观望，其余建议等冬促。实际成交价以商店为准。心愿单使用当前浏览器的本地存储，不写入 Steam 账号。

## 手动更新价格

使用 Python 3.11 或更高版本。该步骤独立于建站和发布，部署不会自动重新采价。

```sh
python -m pip install -r scripts/requirements.txt
python scripts/update.py --prices-only
npm run build
```

使用 `--prices-only` 批量更新 Steam 国区价格。跨日更新时会将上一次采价写入价格曲线，同一天只保留最后一次报价。加 `--id 1091500` 可只更新单款。去掉 `--prices-only` 可同时更新可用评价，这时也可加 `--media` 刷新封面。遇到价格缺失、非人民币报价或请求失败会中止并保留原 JSON。评价暂不可用时保留此前记录。运行后检查差异并推送更改。黑五档的史低基准固定在核对日，后续若出现更低现价会保留黑五档对照。

## 验证

构建包含类型检查、100 款游戏去重、金额与日期一致性检查和 405 张图片检查。浏览器测试使用独立的 Playwright 环境，在本地临时子路径挂载 dist，结束后关闭。

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/smoke.py
```

## 资源

React、TypeScript、Vite、Tailwind CSS、Motion、Zustand、Lucide、Swiper 与 Recharts。字体 Barlow Condensed 和 Noto Sans SC 经 Fontsource 提供，许可随 public 目录发布。游戏封面、库背景与截图来自 Steam 商店及其素材库，权利归原权利人所有。本站为独立导购项目，与 Valve 及游戏发行商无隶属关系。
