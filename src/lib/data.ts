import { getCollection, type CollectionEntry } from 'astro:content'

// 文章按时间排序
export function postsSort(posts: CollectionEntry<'posts'>[]) {
  return posts.slice().sort((a, b) => {
    const dateA = a.data.updatedDate ?? a.data.pubDate
    const dateB = b.data.updatedDate ?? b.data.pubDate
    return new Date(dateB).getTime() - new Date(dateA).getTime()
  })
}

// 获取所有非草稿文章，按时间排序
export async function getAllPosts(): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  return postsSort(allPosts.filter((post) => !post.data.draft))
}

// 获取所有置顶文章
export async function getPinnedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  const pinnedPosts = allPosts.filter((post) => post.data.pinned && !post.data.draft)
  return postsSort(pinnedPosts)
}

// 获取最新的固定数量的文章
export async function getNumPosts(size: number): Promise<CollectionEntry<'posts'>[]> {
  const allPosts = await getCollection('posts')
  return postsSort(allPosts.filter((post) => !post.data.draft)).slice(0, size)
}

// 获取标签
export async function getAllTags(): Promise<Record<string, number>> {
  const allPosts = await getAllPosts()
  const tags = allPosts.flatMap((post) => post.data.tags || [])
  return tags.reduce(
    (acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1
      return acc
    },
    {} as Record<string, number>
  )
}

// 获取project
export async function getAllProjects(): Promise<CollectionEntry<'projects'>[]> {
  const allProjects = await getCollection('projects')
  return allProjects.filter((project) => !project.data.draft).sort((a, b) => (b.data.year ?? 0) - (a.data.year ?? 0))
}

export async function getAllExperiences(): Promise<CollectionEntry<'experiences'>[]> {
  const experiences = await getCollection('experiences')
  return experiences.filter((experience) => !experience.data.draft).sort((a, b) => b.data.order - a.data.order)
}

export function notesSort(notes: CollectionEntry<'notes'>[]) {
  return notes.slice().sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
}

export async function getAllNotes(): Promise<CollectionEntry<'notes'>[]> {
  const notes = await getCollection('notes')
  return notesSort(notes.filter((note) => !note.data.draft))
}

export async function getNotesInColumn(column: string): Promise<CollectionEntry<'notes'>[]> {
  return (await getAllNotes()).filter((note) => note.data.column === column)
}

export function essaysSort(essays: CollectionEntry<'essays'>[]) {
  return essays.slice().sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime())
}

export async function getAllEssays(): Promise<CollectionEntry<'essays'>[]> {
  const essays = await getCollection('essays')
  return essaysSort(essays.filter((essay) => !essay.data.draft))
}

export async function getEssaysInColumn(column: string): Promise<CollectionEntry<'essays'>[]> {
  return (await getAllEssays()).filter((essay) => essay.data.column === column)
}

export function essayReadingMinutes(essay: CollectionEntry<'essays'>) {
  return Math.max(1, Math.round((essay.body?.length ?? 0) / 400))
}
