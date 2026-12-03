# 手记与专栏

手记是比文章更短的记录，按“专栏”组织。当前已有一个专栏：`香港硕士`。

鼠标移到顶部“手记”会展开双栏菜单：左侧是专栏，右侧显示对应专栏最近 5 篇手记；悬停左侧专栏即可切换右侧列表。

## 新建手记

在 `src/content/notes/` 下新建 Markdown 文件，文件名就是 URL，例如：

```text
src/content/notes/hk-master-first-week.md
→ /notes/hk-master-first-week
```

Frontmatter：

```yaml
---
title: 第一周
titleEn: The First Week
summary: 开学第一周的课程、校园与城市。
summaryEn: Courses, campus, and the city in the first week.
pubDate: 2026-09-06
column: hk-master
tags: [香港, 硕士]
language: zh
mood: 新鲜
weather: 晴
location: 香港
---
从这里写正文。
```

- `column` 必须是 `src/lib/note-columns.ts` 里已有的专栏 id。
- `titleEn`、`summaryEn` 可选，用于英文版 `/en/notes`。
- `mood`、`weather`、`location` 可选，会显示在手记的日期信息旁。
- `draft: true` 可以暂时不发布。

## 新增专栏

编辑 `src/lib/note-columns.ts`：

```ts
export const NOTE_COLUMNS = [
  {
    id: 'hk-master',
    name: '香港硕士',
    nameEn: "Hong Kong Master's",
    description: '记录在香港大学读商业分析硕士期间的课程、城市生活与思考。',
    descriptionEn: 'Notes from my MSc in Business Analytics at HKU — courses, city life, and observations.',
    period: '2026.09 — 2027.06',
    order: 1,
  },
  // 新增一个专栏
  {
    id: 'reading',
    name: '阅读',
    nameEn: 'Reading',
    description: '最近读的书与摘录。',
    descriptionEn: 'Books and passages I am reading.',
    period: '2026',
    order: 2,
  },
]
```

然后把新笔记的 `column` 写成 `reading`。专栏会自动出现在：

- `/notes` 的“专栏”区
- 顶部导航“手记”的下拉菜单
- `/notes/column/reading`

## 页面

| 页面 | 路由 |
| --- | --- |
| 手记首页 | `/notes` |
| 专栏 | `/notes/column/<column-id>` |
| 单篇手记 | `/notes/<slug>` |
| 英文版 | `/en/notes`、`/en/notes/column/<column-id>`、`/en/notes/<slug>` |

手记正文使用和文章相同的 Markdown 渲染（`Prose`），会被 Pagefind 索引。
