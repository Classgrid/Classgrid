import { createClient } from '@sanity/client'

const client = createClient({
  projectId: 'a4wk6kp5',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-05-30',
  token: 'REMOVED'
})

const ARTICLE_ID = '3rpjI1abmKeJaJDXiS4TYs'

async function run() {
  await client
    .patch(ARTICLE_ID)
    .unset(['markdownBody'])
    .commit()

  console.log('✅ Unset markdownBody from "Getting Started with Classgrid" article!')
}

run().catch(console.error)
