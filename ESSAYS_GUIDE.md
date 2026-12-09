# 随笔与专栏

随笔是比手记更长的个人写作，按“专栏”组织。当前专栏：`市场与周期`。

鼠标移到顶部“随笔”会展开双栏菜单：左侧是专栏，右侧显示对应专栏最近 5 篇随笔；悬停左侧专栏即可切换右侧列表。

## 新建随笔

在 `src/content/essays/` 下新建 Markdown 文件，文件名就是 URL：

```text
src/content/essays/my-new-essay.md
→ /essays/my-new-essay
```

Frontmatter：

```yaml
---
title: 我的新随笔
titleEn: My New Essay
summary: 一两句话概括这篇随笔。
summaryEn: A one-sentence summary.
pubDate: 2026-12-04
column: market-cycles
tags: [市场, 技术]
language: zh
---
从这里写正文。
```

- 正文用 `##` 作为章节标题；详情页会自动生成目录。
- `column` 必须是 `src/lib/essay-columns.ts` 里已有的专栏 id。
- `titleEn`、`summaryEn` 可选，用于英文版 `/en/essays`。
- `draft: true` 可以暂时不发布。

## 新增专栏

编辑 `src/lib/essay-columns.ts`：

```ts
export const ESSAY_COLUMNS = [
  {
    id: 'market-cycles',
    name: '市场与周期',
    nameEn: 'Markets & Cycles',
    description: '金融市场、流动性、技术变革与制度变化。',
    descriptionEn: 'Financial markets, liquidity, technology shifts, and institutions.',
    period: '2026 —',
    order: 1,
  },
]
```

新增一项后，它会自动出现在：

- `/essays` 的“专栏”区
- 顶部导航“随笔”的下拉菜单
- `/essays/column/<column-id>`

## 页面

| 页面 | 路由 |
| --- | --- |
| 随笔首页 | `/essays` |
| 专栏 | `/essays/column/<column-id>` |
| 单篇随笔 | `/essays/<slug>` |
| 英文版 | `/en/essays`、`/en/essays/column/<column-id>`、`/en/essays/<slug>` |

随笔正文与文章共用 Markdown 渲染（`Prose`），会被 Pagefind 索引。
