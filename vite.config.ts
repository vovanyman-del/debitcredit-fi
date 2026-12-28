import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { readFileSync } from 'node:fs'

import { guides, relatedGuides } from './src/data/guides'

// A dash must not open a line, and an amount must keep its € or % beside it.
// Sources stay plain; both builds pass through here, so markup and hydration agree.
// Price-list names double as lookup keys and are left as written.
const bindText = (text: string) =>
  text.replace(/(?<=\S)(?<!Annual report) (?=[—–] )/g, '\u00a0').replace(/(?<=\d) (?=[€%])/g, '\u00a0')
const bindTextPlugin = {
  name: 'bind-text',
  enforce: 'pre' as const,
  transform(code: string, id: string) {
    if (!/\/src\/(data|i18n|signature|pages|components)\/.*\.tsx?$/.test(id.split('?')[0])) return
    return { code: bindText(code), map: null }
  },
}

// Derive the searchable catalog at build time from the canonical articles.
// Only the article route downloads a body, one file per slug.
const guideCards = guides.map(({ slug, content }) => ({
  slug,
  content: Object.fromEntries(
    Object.entries(content).map(([locale, { title, description }]) => [locale, { title: bindText(title), description: bindText(description) }]),
  ),
  related: relatedGuides(slug, 3).map((article) => article.slug),
}))

// The form calls the test project from a preview and from this computer, the live one from the live site.
const live = process.env.VERCEL_ENV === 'production'
const invoiceEndpoint = `https://${live ? 'elycnagcxbeleosrzqgm' : 'mzmebakvxphofmklcqon'}.supabase.co/functions/v1/free-invoice`
if (live && readFileSync('src/free-invoice/free-invoice.js', 'utf8').includes('FREE_INVOICE_STUB')) {
  throw new Error('src/free-invoice/free-invoice.js is still the stand-in. Copy the built widget before publishing.')
}

export default defineConfig({
  worker: { format: 'es' },
  define: { __GUIDE_CARDS__: JSON.stringify(guideCards), __FREE_INVOICE_ENDPOINT__: JSON.stringify(invoiceEndpoint) },
  plugins: [bindTextPlugin, react(), tailwindcss()],
})
