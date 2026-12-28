import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

import { guides, relatedGuides } from './src/data/guides'
import { turnstileKey } from './src/free-invoice/turnstile.ts'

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
// Vercel says which of the two it builds. When it does not, stop instead of guessing.
const { VERCEL, VERCEL_ENV, VERCEL_GIT_COMMIT_REF } = process.env
const live = VERCEL_ENV === 'production'
if (VERCEL && (!['production', 'preview', 'development'].includes(VERCEL_ENV ?? '') || (VERCEL_GIT_COMMIT_REF === 'main' && !live))) {
  throw new Error(`Free invoice: Vercel builds "${VERCEL_GIT_COMMIT_REF}" as "${VERCEL_ENV}", so it is unclear whether the form must call the live project.`)
}
const invoiceTurnstileKey = turnstileKey(live)
const invoiceEndpoint = `https://${live ? 'elycnagcxbeleosrzqgm' : 'mzmebakvxphofmklcqon'}.supabase.co/functions/v1/free-invoice`
// The form is built elsewhere and copied here together with its fingerprint. One without the other must not go out.
const widget = 'src/free-invoice/free-invoice.js'
if (createHash('sha256').update(readFileSync(widget)).digest('hex') !== readFileSync(widget + '.sha256', 'utf8').split(' ')[0]) {
  throw new Error(widget + ' is not the build recorded in ' + widget + '.sha256. Copy both from debitcredit-pro (npm run build:free-invoice).')
}

export default defineConfig({
  worker: { format: 'es' },
  define: { __GUIDE_CARDS__: JSON.stringify(guideCards), __FREE_INVOICE_ENDPOINT__: JSON.stringify(invoiceEndpoint), __TURNSTILE_KEY__: JSON.stringify(invoiceTurnstileKey) },
  plugins: [bindTextPlugin, react(), tailwindcss()],
})
