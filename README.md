# 严啸峦 · Xiaoluan Yan — 个人学术主页

基于 [Start Bootstrap Agency](https://github.com/StartBootstrap/startbootstrap-agency) 改造的中英双语个人学术主页。
内容取自中国科学院海洋研究所个人简介（严啸峦，物理海洋学博士后）。

## 快速开始

```bash
npm install      # 首次安装依赖
npm run build    # 编译到 dist/
npm start        # 编译 + 本地预览（browser-sync，自动刷新）
```

`dist/` 是纯静态产物，直接把整个目录上传到任意静态托管（GitHub Pages、Netlify、Vercel、学校服务器）即可。

## 发布到 GitHub Pages

仓库里已带好 `.github/workflows/deploy.yml`：每次 push 到 `main`，GitHub 会自动 `npm ci && npm run build`
并把 `dist/` 发布到 Pages，不需要把编译产物提交进仓库（`dist/` 已加入 `.gitignore`）。

- 仓库：<https://github.com/XiaoluanYan/XiaoluanYan.github.io>
- 站点：<https://xiaoluanyan.github.io/>

仓库名和用户名一致（都是 `XiaoluanYan`），所以这是「用户站点」，根路径直接就是这个站，
网址里不带仓库名。

**首次发布：**

1. 仓库 → Settings → Pages → Build and deployment → Source 选 **GitHub Actions**。
2. 本地执行：

   ```bash
   git push -u origin main
   ```

3. 打开仓库的 **Actions** 标签页，等 "Deploy to GitHub Pages" 变绿，站点即上线。首次可能要 1–2 分钟。

**以后更新：** 改内容 → `npm run build`（本地自检）→ `git add -A && git commit -m "update"` → `git push`。
CI 会重新构建，不用管 `dist/`。

**常见问题：**

- Actions 报 `Get Pages site failed`：Source 没设成 GitHub Actions，改完重跑一次。
- 页面 404：确认仓库是 public（私有仓库的 Pages 需要 GitHub Pro）。
- 样式或图标没出来：Google Fonts / Font Awesome 的 CDN 在国内可能慢，字体有系统回退，不会崩版。

## 目录结构

```
src/
  pug/
    index.pug                         页面结构（唯一入口）
    includes/mixins.pug               +t(en, zh) 双语混入
    includes/bs-modal.pug             B.S. · Beside Science 弹窗
  scss/
    variables/_colors.scss            主色（$ocean 深蓝 / $sky 浅蓝 / $navy 夜色）
    variables/_typography.scss        字体栈（Latin + 中文字体回退）
    sections/_publications.scss       论文列表
  sections/_about.scss              About 区块 + B.S. 弹窗样式
    sections/*.scss                   其余区块（masthead / navbar / timeline / contact ...）
  js/scripts.js                       导航收缩、滚动高亮、语言切换
  assets/img/                         头图、项目配图（手写 SVG）与个人照片 portrait.jpg
  assets/js/bootstrap.bundle.min.js   Bootstrap 5.2.3，本地托管，不依赖 CDN
```

## 区块顺序

Masthead → **About（照片 + 简介 + 信息卡 + B.S. 按钮）** → Research → Publications → Education → Fieldwork → Contact

研究方向卡的图标在 `index.pug` 里通过 `+iconStack('fa-hurricane')` 这类写法指定，换图标改那个类名即可。

About 里的 **B.S. · Beside Science** 按钮会打开一个弹窗（`src/pug/includes/bs-modal.pug`），
目前放了 Bilibili 频道卡片（space.bilibili.com/13673570）和一块「后续补充」占位；
要加新条目，在那个文件里照 `.bs-link` 的写法复制一块即可。

导航在 ≥992px（lg）展开成横向链接，更窄的屏幕收进汉堡菜单。

## 修改内容

所有文案都在 `src/pug/index.pug` 里，每句话都通过 `+t('English', '中文')` 传入。改完执行 `npm run build`。
页面 `<head>` 里还有一段 JSON-LD（schema.org Person），改姓名/单位时记得同步。

需要替换的个人信息：

| 位置 | 当前值 |
| --- | --- |
| 邮箱 | `yanxl@qdio.ac.cn`（masthead 按钮、contact、footer 共 5 处） |
| ResearchGate | `https://www.researchgate.net/profile/Xiaoluan-Yan-2` |
| ORCID | `0009-0009-7668-7885`（contact 卡片、footer、论文列表底部、JSON-LD） |
| 地址 | 山东省青岛市黄岛区海军路 88 号 |
| 论文 DOI | `#publications` 区块四条 `a.pub-link`（第一作者的两篇带 `span.pub-badge`） |

内容来源：中科院海洋所个人简介 PDF + ResearchGate（职位、研究方向、论文摘要细节）
+ ORCID（作品记录）+ Scopus + Crossref（DOI 元数据）+ 海洋所新闻稿（合作论文的作者顺序）。
若要改职位/单位，搜索 `Postdoctoral Researcher` 与 `Institute of Oceanology`。

- 加论文：复制一个 `article.pub-item` 整块，改年份、标题、作者、期刊、DOI；自己的名字用 `<strong>` 加粗，第一作者加 `span.pub-badge`。
- 论文条目不写简介，只留年份 / 标题 / 作者 / 期刊 / DOI，保持列表紧凑。

## B.S. 里的 Sayings to Live By

箴言内容单独放在 `content/sayings-to-live-by.md`，构建时会被复制到 `dist/assets/`，
弹窗打开时用 `fetch` 读取并渲染（见 `src/js/scripts.js` 里的 `renderMarkdown`）。
改文字只需要编辑那个 md，不用碰 pug。

弹窗标题和 B.S. 里的入口名固定写成 `Sayings to Live By`，**不做翻译**——内容是多种语言的原文，
中文界面下同样显示英文标题。

一个 `>` 块里用空的 `>` 行分段，可以把同一句话的不同语言版本放进同一个引用块（末尾的 `> — 出处` 会变成小字出处），
例如心经的梵文转写 / 英译 / 汉文就是这样堆在一起的。

支持的 Markdown 子集（故意保持很小）：

- `#` / `##` 标题（文件第一个 H1 会被跳过，因为弹窗标题已经有了）
- `> 引文` + 紧跟一行 `> — 出处`，会渲染成引言块，出处自动转成小号大写
- `-` 无序列表、`---` 分隔线
- 行内 `**粗体**`、`*斜体*`、`` `代码` ``、`[文字](链接)`

写法示例：

```markdown
> Anything worth doing is worth doing right.
> — Billy Kessler
```

## 文案导出（只改字、不碰代码）

```bash
npm run export:copy
```

会把页面上所有文字导出到 `content/`：

- `content/site-copy.csv` — 编号 / 区块 / English / 中文 / 源码位置 / 备注，可直接用 Excel 打开编辑（UTF-8 BOM，中文不乱码）
- `content/site-copy.md` — 同样的内容，按区块排版，便于快速通读

共 148 条：117 条双语（对应 `+t('英文','中文')`）+ 31 条固定文本（作者、期刊、DOI、年份等两种语言共用）。
改完表格后可以发回来按编号回填，也可以照着「源码位置」自己在 `index.pug` 里改。

## 双语切换

每条文案都有 `.lang-en` / `.lang-zh` 两个 `<span>`，切换只是给 `<html>` 加减 `lang-zh` 类，不重新渲染内容。
默认英文；访客点过切换后记在 localStorage（`xy-lang`），下次按他的选择来。
`<head>` 里有一小段内联脚本，在首屏绘制前决定语言，避免闪烁。

切换按钮 `.lang-switch` 放在 `#navbarResponsive` **外面**，所以在手机上（菜单收起时）也常驻右上角，
不会藏进汉堡菜单里。

## 说明

- 联系表单（SB Forms）已移除：它需要 startbootstrap.com 的付费 API token 才能真正发信，这里改为邮箱 / ResearchGate / 地址三张卡片 + `mailto:` 按钮。
- 头图与项目配图是脚本生成的示意 SVG，可直接换成自己的图（放 `src/assets/img/` 并改路径）。
- About 用的照片是 `src/assets/img/portrait.jpg`（1988×1326），换图时保持 3:2 左右的横构图最稳。
- Bootstrap JS 已改为本地文件（`src/assets/js/`），菜单和项目弹窗不再依赖 jsdelivr。
  **图标仍走 Font Awesome 的 CDN**（use.fontawesome.com）；如果要完全离线，把 `@fortawesome/fontawesome-free`
  的 `css/all.min.css` 与 `webfonts/` 拷进 `src/assets/` 并把 head 里的 script 换成 stylesheet 即可。
- 字体走 Google Fonts（Montserrat / Roboto Slab / Noto Sans SC）。国内访问不稳定时中文会自动回退到苹方 / 微软雅黑，不影响排版。

## License

模板部分遵循 MIT（见 `LICENSE`）；页面内容版权归严啸峦所有。
