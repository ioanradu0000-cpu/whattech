import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDirectory = path.join(projectRoot, 'dist')
const expectedOrigin = 'https://www.askwhattech.com'
const expectedAdSenseClient = 'ca-pub-1521253372438311'

function verifyAdSense(html, route) {
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] || ''
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]*adsbygoogle\.js[^"]*)"[^>]*>/g)]
  if (scripts.length !== 1 || !head.includes(scripts[0][0])) {
    throw new Error(`Expected one AdSense script in the head for ${route}`)
  }
  const [tag, source] = scripts[0]
  const url = new URL(source)
  if (url.origin !== 'https://pagead2.googlesyndication.com'
    || url.pathname !== '/pagead/js/adsbygoogle.js'
    || url.searchParams.get('client') !== expectedAdSenseClient
    || !/\sasync(?:\s|=|>)/.test(tag)
    || !tag.includes('data-overlays="collapsed-bottom"')
    || !tag.includes('crossorigin="anonymous"')) {
    throw new Error(`Incorrect AdSense publisher or anchor configuration for ${route}`)
  }
}

function pagePath(pathname) {
  return pathname === '/'
    ? path.join(distDirectory, 'index.html')
    : path.join(distDirectory, `${pathname.slice(1)}.html`)
}

function requirePattern(html, pattern, message) {
  const match = html.match(pattern)
  if (!match) throw new Error(message)
  return match[1]
}

const sitemap = await readFile(path.join(distDirectory, 'pages-sitemap.xml'), 'utf8')
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]))
if (!urls.length) throw new Error('The static sitemap contains no URLs.')

const seenCanonicals = new Set()
for (const url of urls) {
  if (url.origin !== expectedOrigin) throw new Error(`Unexpected sitemap origin: ${url.href}`)
  const html = await readFile(pagePath(url.pathname), 'utf8')
  verifyAdSense(html, url.pathname)
  if (html.includes('data-sponsored-campaign=')) throw new Error(`Paid campaigns must not be baked into static HTML: ${url.pathname}`)
  if (url.pathname === '/deals' && (!html.includes('Sponsored Deal') || !html.includes('WhatTech Picks') || !html.includes('Check compatibility'))) {
    throw new Error('The Deals page must contain meaningful independent content before JavaScript runs.')
  }
  const title = requirePattern(html, /<title>([^<]+)<\/title>/, `Missing title for ${url.pathname}`)
  const description = requirePattern(html, /<meta name="description" content="([^"]+)" \/>/, `Missing description for ${url.pathname}`)
  const canonical = requirePattern(html, /<link rel="canonical" href="([^"]+)" \/>/, `Missing canonical for ${url.pathname}`)
  const openGraphTitle = requirePattern(html, /<meta property="og:title" content="([^"]+)" \/>/, `Missing Open Graph title for ${url.pathname}`)
  const openGraphDescription = requirePattern(html, /<meta property="og:description" content="([^"]+)" \/>/, `Missing Open Graph description for ${url.pathname}`)
  const openGraphUrl = requirePattern(html, /<meta property="og:url" content="([^"]+)" \/>/, `Missing Open Graph URL for ${url.pathname}`)

  if (title === 'WhatTech' || !description) throw new Error(`Generic metadata remained on ${url.pathname}`)
  if (openGraphTitle !== title || openGraphDescription !== description) throw new Error(`Open Graph metadata differs on ${url.pathname}`)
  if (canonical !== url.href || openGraphUrl !== url.href) throw new Error(`Canonical metadata differs from the sitemap on ${url.pathname}`)
  if (seenCanonicals.has(canonical)) throw new Error(`Duplicate canonical generated for ${url.pathname}`)
  seenCanonicals.add(canonical)
  if (html.includes('<div id="root"></div>') || !html.includes('<main')) throw new Error(`Initial page content is empty for ${url.pathname}`)
  if (url.pathname.split('/').length > 3 && url.pathname.startsWith('/devices/') && !html.includes('Important specifications')) {
    throw new Error(`Device specifications are missing from ${url.pathname}`)
  }
  const hasHomeStructuredData = html.includes('<script type="application/ld+json">')
  if ((url.pathname === '/') !== hasHomeStructuredData) throw new Error(`Homepage structured data leaked on ${url.pathname}`)
}

const forumFallback = await readFile(path.join(distDirectory, 'forum-question.html'), 'utf8')
verifyAdSense(forumFallback, '/forum/:postId fallback')
verifyAdSense(await readFile(path.join(distDirectory, 'app-shell.html'), 'utf8'), '/admin fallback')
if (forumFallback.includes('rel="canonical"') || forumFallback.includes('property="og:url"')) {
  throw new Error('The dynamic forum fallback must not contain a static canonical URL.')
}
if (!forumFallback.includes('Loading question')) throw new Error('The dynamic forum fallback has no meaningful loading content.')

const adsTxt = await readFile(path.join(distDirectory, 'ads.txt'), 'utf8')
if (adsTxt.trim() !== 'google.com, pub-1521253372438311, DIRECT, f08c47fec0942fa0') {
  throw new Error('ads.txt does not authorize the configured AdSense publisher.')
}

console.log(`Verified ${urls.length} prerendered sitemap URLs with populated HTML and matching metadata.`)
console.log(`Verified bottom-only AdSense configuration across ${urls.length + 2} HTML documents and ads.txt.`)
