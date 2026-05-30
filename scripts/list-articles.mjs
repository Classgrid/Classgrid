import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'a4wk6kp5',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-05-30',
  token: 'REMOVED'
})

// Find the "Getting Started" category
const category = await client.fetch(`*[_type == "helpCategory" && title == "Getting Started"][0]`)
console.log('Category:', JSON.stringify(category, null, 2))

// Find articles in that category
const articles = await client.fetch(
  `*[_type == "helpArticle" && category._ref == $catId]{_id, "title": title.en, "slug": slug.current}`,
  { catId: category._id }
)
console.log('Articles in Getting Started:', JSON.stringify(articles, null, 2))
