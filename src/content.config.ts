import { glob } from 'astro/loaders'
import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { POSTS_CONFIG } from '~/config'
import type { CoverLayout, PostType } from '~/types'

const posts = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/posts',
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        description: z.string(),
        pubDate: z.date(),
        tags: z.array(z.string()).optional(),
        category: z.string().default('学习与生活'),
        language: z.enum(['zh', 'en']).default('zh'),
        updatedDate: z.date().optional(),
        author: z.string().optional(),
        cover: image().optional(),
        ogImage: image().optional(),
        recommend: z.boolean().default(false),
        postType: z.custom<PostType>().optional(),
        coverLayout: z.custom<CoverLayout>().optional(),
        pinned: z.boolean().default(false),
        draft: z.boolean().default(false),
        license: z.string().optional(),
      })
      .transform((data) => ({
        ...data,
        ogImage: POSTS_CONFIG.ogImageUseCover && data.cover ? data.cover : data.ogImage,
      })),
})

const projects = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/projects',
  }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      nameEn: z.string(),
      description: z.string(),
      descriptionEn: z.string(),
      summary: z.string().optional(),
      summaryEn: z.string().optional(),
      year: z.number().optional(),
      updatedDate: z.date().optional(),
      role: z.array(z.string()).default([]),
      roleEn: z.array(z.string()).default([]),
      sectionsEn: z.array(z.object({ heading: z.string(), body: z.array(z.string()) })).default([]),
      githubUrl: z.string().optional(),
      website: z.string().optional(),
      references: z
        .array(
          z.object({
            label: z.string(),
            labelEn: z.string(),
            url: z.url(),
          })
        )
        .default([]),
      type: z.string().default('image'),
      cover: image().optional(),
      icon: image().optional(),
      gallery: z
        .array(
          z.object({
            image: image(),
            caption: z.string(),
            captionEn: z.string(),
          })
        )
        .default([]),
      imageClass: z.string().optional(),
      star: z.number().optional(),
      fork: z.number().optional(),
      draft: z.boolean().default(false),
    }),
})

const experiences = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/experiences',
  }),
  schema: z.object({
    company: z.string(),
    companyEn: z.string().optional(),
    role: z.string(),
    roleEn: z.string(),
    period: z.string(),
    location: z.string().optional(),
    summary: z.string(),
    summaryEn: z.string(),
    order: z.number(),
    tags: z.array(z.string()).default([]),
    tagsEn: z.array(z.string()).default([]),
    sectionsEn: z.array(z.object({ heading: z.string(), body: z.array(z.string()) })).default([]),
    draft: z.boolean().default(false),
  }),
})

const notes = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/notes',
  }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    summary: z.string(),
    summaryEn: z.string().optional(),
    pubDate: z.date(),
    column: z.string().default('hk-master'),
    tags: z.array(z.string()).default([]),
    language: z.enum(['zh', 'en']).default('zh'),
    mood: z.string().optional(),
    weather: z.string().optional(),
    location: z.string().optional(),
    draft: z.boolean().default(false),
  }),
})

const essays = defineCollection({
  loader: glob({
    pattern: '**/*.{md,mdx}',
    base: './src/content/essays',
  }),
  schema: z.object({
    title: z.string(),
    titleEn: z.string().optional(),
    summary: z.string(),
    summaryEn: z.string().optional(),
    pubDate: z.date(),
    column: z.string().default('market-cycles'),
    tags: z.array(z.string()).default([]),
    language: z.enum(['zh', 'en']).default('zh'),
    draft: z.boolean().default(false),
  }),
})

export const collections = { posts, projects, experiences, notes, essays }
