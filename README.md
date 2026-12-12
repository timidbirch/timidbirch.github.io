<div align="center">
<h1>timidbirch</h1>
<p>个人网站与长期笔记：量化交易、商业分析、AI 系统与信息安全。</p>
<p>
<a href="https://timidbirch.github.io">网站</a> ·
<a href="https://timidbirch.github.io/blog">文章</a> ·
<a href="https://timidbirch.github.io/rss.xml">RSS</a>
</p>
</div>

## 关于

这个仓库是 [timidbirch.github.io](https://timidbirch.github.io) 的源码，用 Astro 构建，部署在 GitHub Pages。

站点以中文为主，`/en` 提供英文界面，正文保留各自 `language` 声明的原文。内容分成几个部分：

- `/blog` 文章：量化研究、项目复盘、技术笔记
- `/notes` 手记：按专栏归档的短篇记录
- `/essays` 随笔：更长、更完整的思考
- `/projects` 项目：作品与研究实践
- `/experience` 实践经历

## 技术栈

- Astro 6 + TypeScript，静态输出
- React 19，用于交互组件
- Tailwind CSS 4
- MDX、Expressive Code、KaTeX
- Pagefind 全文搜索
- GitHub Actions + GitHub Pages

## 本地开发

需要 Node.js 22.12 或更高版本，以及 npm 9.6 以上。

```bash
npm ci
npm run dev
```

默认地址是 `http://localhost:4321`。如果不想占着终端，可以放到后台跑：

```bash
npm run dev -- --background
npx astro dev status   # 查看状态
npx astro dev logs     # 查看日志
npx astro dev stop     # 停止
```

## 目录结构

```text
src/
  config.ts          站点信息、导航、各版块文案
  content.config.ts  内容集合与 frontmatter 校验
  content/
    posts/           文章
    notes/           手记（按专栏）
    essays/          随笔（按专栏）
    projects/        项目
    experiences/     实践经历
  components/        页面组件
  pages/             路由，/en 下为英文页面
  lib/               分类、专栏、feed 等
plugins/             Markdown / Rehype 插件
scripts/             Obsidian 同步脚本与测试
public/              静态资源与文章图片
```

## 写文章

文章直接放在 `src/content/posts/`，文件名就是地址里的 slug，例如 `hk-opening-auction-mispricing.md` 对应 `/blog/hk-opening-auction-mispricing`。

```yaml
---
title: 开盘竞价里的 1 分钟
description: 一两句话说明这篇文章写了什么。
pubDate: 2026-12-09
category: 金融与量化
tags:
  - 港股
  - ETF
language: zh
draft: false
---
```

正文用 `##` 分节，详情页会自动生成目录。`draft: true` 的文章不会进入列表和构建。

图片放在 `public/media/blog/<slug>/`，正文里用绝对路径引用：

```markdown
![说明](/media/blog/<slug>/figure.png)
```

文章分类固定为四个，写在 `src/lib/blog-categories.ts`：

| 分类 | 大致内容 |
| :--- | :--- |
| 技术与 AI | AI 系统、编程实践、信息安全 |
| 金融与量化 | 市场观察、量化研究、交易思考 |
| 产品与创业 | 产品设计、从想法到落地 |
| 学习与生活 | 学习方法、日常观察、随笔 |

手记和随笔按专栏归档，专栏定义在 `src/lib/note-columns.ts` 和 `src/lib/essay-columns.ts`。手记用 `column: hk-master`，随笔用 `column: market-cycles`。

### 从 Obsidian 发布

如果文章先在 Obsidian 里写，可以同步进仓库：

```bash
npm run blog:sync -- --dry-run   # 先看会导出什么
npm run blog:sync                # 生成文章和图片
```

生成的文件在 `src/content/posts/obsidian/` 和 `public/media/blog/obsidian/`，不要直接编辑，改原文后重新同步。同步规则和注意事项见 [BLOG_GUIDE.md](./BLOG_GUIDE.md)。

## 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `npm run dev` | 启动开发服务器 |
| `npm run check` | Astro 类型与内容校验 |
| `npm run build` | 校验、构建并生成搜索索引 |
| `npm run preview` | 本地预览构建产物 |
| `npm run format` | 检查 Prettier 格式 |
| `npm run format:write` | 写入格式化结果 |
| `npm run blog:sync` | 从 Obsidian 同步文章 |
| `npm run blog:test` | 测试同步脚本与分类规则 |

提交前至少跑一遍 `npm run check` 和 `npm run build`。

## 部署

推送到 `personal-space` 分支即可。`.github/workflows/deploy.yml` 会自动构建并发布到 GitHub Pages，不需要手动上传 `dist/`。

开始修改前先同步远端：

```bash
git pull --ff-only origin personal-space
```

完整流程见 [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)，样式与排版约定见 [DESIGN.md](./DESIGN.md)。

## 约定

- 这是公开仓库。不要提交密钥、账户信息、券商数据或私人笔记。
- `dist/`、`.astro/`、`node_modules/`、`.env` 已被忽略，本地笔记库也不在提交范围内。
- Obsidian 同步生成的文章和图片不要手改。
- 站点文案、导航和版块说明优先改 `src/config.ts`。

## 许可

[MIT](./LICENSE)。界面基于 Litos 主题二次修改，感谢原作者。
