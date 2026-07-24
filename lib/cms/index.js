import { cache } from 'react'
import { SITE_CONFIG } from '../constants.js'
import { getConfiguredCmsDomain } from '../cmsDomain.js'
import { normalizeCmsContentLinks } from '../utils.js'

const CACHE_SECONDS = 300
const FIXED_TEMPLATE_BY_PATH = new Map([
  ['about-us', 'about'],
  ['about', 'about'],
  ['contact-us', 'contact'],
  ['contact', 'contact'],
  ['privacy-policy', 'privacy'],
  ['privacy', 'privacy'],
  ['terms', 'terms'],
  ['packages', 'packages'],
])

function getPublicConfig() {
  const supabaseUrl = String(process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '')
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required for public CMS reads.')
  }

  return { supabaseUrl, supabaseAnonKey }
}

export async function getCmsDomain() {
  return getConfiguredCmsDomain(process.env.CMS_SITE_DOMAIN, SITE_CONFIG.siteUrl)
}

async function rpc(functionName, body, cacheKey) {
  const { supabaseUrl, supabaseAnonKey } = getPublicConfig()
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: `Bearer ${supabaseAnonKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    next: {
      revalidate: CACHE_SECONDS,
      tags: ['cms', cacheKey],
    },
  })

  if (!response.ok) {
    throw new Error(`Public CMS RPC ${functionName} failed with ${response.status}.`)
  }

  return response.json()
}

function imageToEmbedded(image) {
  if (!image?.url) return null
  return {
    source_url: image.url,
    alt_text: image.alt || '',
    caption: { rendered: image.caption || '' },
    media_details: {
      width: image.width || 1200,
      height: image.height || 675,
    },
  }
}

function adaptCategory(category) {
  if (!category) return null
  return {
    id: category.slug,
    name: category.name,
    slug: category.slug,
    description: category.description || '',
    count: Number(category.postCount || 0),
    taxonomy: 'category',
  }
}

function adaptAuthor(author) {
  if (!author) return null
  return {
    id: author.slug,
    name: author.name,
    slug: author.slug,
    description: author.bio || '',
    avatar_urls: author.avatar?.url ? { 96: author.avatar.url } : {},
  }
}

function adaptPost(post) {
  if (!post) return null
  const category = adaptCategory(post.category)
  const author = adaptAuthor(post.author)
  const image = imageToEmbedded(post.featuredImage)
  const terms = category ? [[category]] : [[]]
  const readingTimeMinutes = Number(post.readingTimeMinutes)

  return {
    id: post.id || post.slug,
    slug: post.slug,
    date: post.publishedAt || post.updatedAt || null,
    modified: post.updatedAt || post.publishedAt || null,
    title: { rendered: post.title || '' },
    content: { rendered: normalizeCmsContentLinks(post.bodyHtml || '') },
    readingTimeMinutes:
      Number.isFinite(readingTimeMinutes) && readingTimeMinutes > 0
        ? Math.ceil(readingTimeMinutes)
        : null,
    _embedded: {
      author: author ? [author] : [],
      'wp:featuredmedia': image ? [image] : [],
      'wp:term': terms,
    },
    yoast_head_json: {
      title: post.seo?.title || null,
      description: post.seo?.metaDescription || null,
      canonical: post.seo?.canonicalUrl || null,
      robots: post.seo?.robotsMeta || null,
    },
    cms: post,
  }
}

function adaptTemplate(template) {
  if (!template) return null
  const data = template.contentData || {}
  const bodyHtml = data.bodyText || data.introHtml || data.introText || data.contactIntro || data.heroText || ''
  return {
    id: template.templateKey,
    slug: String(template.path || '').replace(/^\//, ''),
    date: template.publishedAt || template.updatedAt || null,
    modified: template.updatedAt || template.publishedAt || null,
    title: { rendered: template.title || '' },
    content: { rendered: normalizeCmsContentLinks(bodyHtml) },
    _embedded: {
      author: adaptAuthor(template.author) ? [adaptAuthor(template.author)] : [],
      'wp:featuredmedia': imageToEmbedded(template.ogImage || data.mainImage || data.heroImage)
        ? [imageToEmbedded(template.ogImage || data.mainImage || data.heroImage)]
        : [],
      'wp:term': [[]],
    },
    yoast_head_json: {
      title: template.seo?.title || null,
      description: template.seo?.metaDescription || null,
      canonical: template.seo?.canonicalUrl || null,
      robots: template.seo?.robotsMeta || null,
    },
    cms: template,
  }
}

function adaptPage(page) {
  if (!page) return null
  return {
    id: page.id || page.path,
    slug: String(page.path || '').replace(/^\//, ''),
    date: page.publishedAt || null,
    modified: page.updatedAt || page.publishedAt || null,
    title: { rendered: page.title || '' },
    content: { rendered: normalizeCmsContentLinks(page.bodyHtml || page.bodyText || '') },
    _embedded: {
      author: adaptAuthor(page.author) ? [adaptAuthor(page.author)] : [],
      'wp:featuredmedia': imageToEmbedded(page.featuredImage)
        ? [imageToEmbedded(page.featuredImage)]
        : [],
      'wp:term': [[]],
    },
    yoast_head_json: {
      title: page.seo?.title || null,
      description: page.seo?.metaDescription || null,
      canonical: page.seo?.canonicalUrl || null,
      robots: page.seo?.robotsMeta || null,
    },
    cms: page,
  }
}

const getPostsForDomain = cache(async (domain, options = {}) => {
  const page = Math.max(Number(options.page || 1), 1)
  const perPage = Math.min(Math.max(Number(options.perPage || 10), 1), 50)
  const result = await rpc(
    'list_public_posts_page',
    {
      domain,
      category_slug: options.categorySlug || options.categoryId || null,
      author_slug: options.authorSlug || options.authorId || null,
      search: options.search || null,
      limit_count: perPage,
      offset_count: (page - 1) * perPage,
    },
    `posts:${domain}:${options.categorySlug || options.categoryId || ''}:${options.authorSlug || options.authorId || ''}:${options.search || ''}:${page}:${perPage}`
  )
  const excluded = new Set(options.excludeSlugs || [])
  const posts = (result.items || []).map(adaptPost).filter((post) => !excluded.has(post.slug))
  const total = Number(result.total || 0)
  return {
    posts,
    total,
    totalPages: Math.max(Math.ceil(total / perPage), 1),
    invalidPage: page > 1 && posts.length === 0,
  }
})

export async function getPosts(options = {}) {
  return getPostsForDomain(await getCmsDomain(), options)
}

const getPostBySlugForDomain = cache(async (domain, slug) => (
  adaptPost(await rpc('get_public_post', { domain, slug }, `post:${domain}:${slug}`))
))

const getCategoriesForDomain = cache(async (domain) => {
  const categories = await rpc('list_public_categories', { domain }, `categories:${domain}`)
  return (categories || []).map(adaptCategory)
})

const getAuthorBySlugForDomain = cache(async (domain, slug) => (
  adaptAuthor(await rpc('get_public_author', { domain, author_slug: slug }, `author:${domain}:${slug}`))
))

const getPageBySlugForDomain = cache(async (domain, slug) => {
  const templateKey = FIXED_TEMPLATE_BY_PATH.get(slug)
  if (templateKey) {
    return adaptTemplate(await rpc('get_public_template_content', {
      domain,
      template_key: templateKey,
    }, `template:${domain}:${templateKey}`))
  }
  return adaptPage(await rpc('get_public_page', {
    domain,
    page_path: `/${slug}`,
  }, `page:${domain}:/${slug}`))
})

const getCurrentQuizForDomain = cache(async (domain) => (
  rpc('cms_public_get_current_quiz', {}, `quiz:${domain || 'global'}`)
))

const getHomeTemplateForDomain = cache(async (domain) => (
  rpc('get_public_template_content', {
    domain,
    template_key: 'home',
  }, `template:${domain}:home`)
))

const getSiteSettingsForDomain = cache(async (domain) => (
  rpc('get_public_site_settings', { domain }, `settings:${domain}`)
))

const getRedirectsForDomain = cache(async (domain) => (
  rpc('list_public_redirects', { domain }, `redirects:${domain}`)
))

const getContentIndexForDomain = cache(async (domain) => (
  rpc('list_public_content_index', { domain }, `content-index:${domain}`)
))

export async function getPostsByCategory(categoryId, page = 1, perPage = 10) {
  return getPosts({ page, perPage, categoryId, excludeSlugs: ['daily-quiz'] })
}

export async function getPostsByAuthor(authorId, page = 1, perPage = 10) {
  return getPosts({ page, perPage, authorId, excludeSlugs: ['daily-quiz'] })
}

export async function searchPosts(search, page = 1, perPage = 10) {
  return getPosts({ page, perPage, search, excludeSlugs: ['daily-quiz'] })
}

export async function getPostBySlug(slug) {
  return getPostBySlugForDomain(await getCmsDomain(), slug)
}

export async function getLatestPosts(count = 5) {
  const { posts } = await getPosts({ perPage: Math.min(count, 50), excludeSlugs: ['daily-quiz'] })
  return posts
}

export async function getLatestPostCards(count = 50) {
  return getLatestPosts(Math.min(count, 50))
}

export async function getMostCommentedPosts(count = 5, fallbackPosts = []) {
  return (fallbackPosts.length ? fallbackPosts : await getLatestPosts(count)).slice(0, count)
}

export async function getRelatedPosts(categoryId, excludePostId, count = 3) {
  const { posts } = await getPosts({ categoryId, perPage: Math.min(count + 1, 50) })
  return posts.filter((post) => post.id !== excludePostId).slice(0, count)
}

export async function getCategories() {
  return getCategoriesForDomain(await getCmsDomain())
}

export async function getCategoryBySlug(slug) {
  return (await getCategories()).find((category) => category.slug === slug) || null
}

export async function getAuthorBySlug(slug) {
  return getAuthorBySlugForDomain(await getCmsDomain(), slug)
}

export async function getPageBySlug(slug) {
  return getPageBySlugForDomain(await getCmsDomain(), slug)
}

export async function getAllCategorySlugs() {
  return (await getCategories()).map((category) => ({ slug: category.slug }))
}

export async function getCurrentQuiz() {
  return getCurrentQuizForDomain(await getCmsDomain())
}

export async function getHomeTemplate() {
  return getHomeTemplateForDomain(await getCmsDomain())
}

export async function getSiteSettings() {
  return getSiteSettingsForDomain(await getCmsDomain())
}

export async function getRedirects() {
  return getRedirectsForDomain(await getCmsDomain())
}

export async function getContentIndex() {
  return getContentIndexForDomain(await getCmsDomain())
}

export function formatCmsTemplate(value, date) {
  return String(value || '').replaceAll('{date}', date)
}
