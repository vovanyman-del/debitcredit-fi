import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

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

export default defineConfig({
  worker: { format: 'es' },
  define: { __GUIDE_CARDS__: JSON.stringify(guideCards) },
  plugins: [bindTextPlugin, react(), tailwindcss()],
})
