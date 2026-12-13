import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

import { guides, relatedGuides } from './src/data/guides'

// Derive the searchable catalog at build time from the canonical articles.
// Only the article route downloads a body, one file per slug.
const guideCards = guides.map(({ slug, content }) => ({
  slug,
  content: Object.fromEntries(
    Object.entries(content).map(([locale, { title, description }]) => [locale, { title, description }]),
  ),
  related: relatedGuides(slug, 3).map((article) => article.slug),
}))

export default defineConfig({
  worker: { format: 'es' },
  define: { __GUIDE_CARDS__: JSON.stringify(guideCards) },
  plugins: [react(), tailwindcss()],
})
