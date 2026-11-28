// Creates 100 PUBLISHED test reviews in Sanity, all with ids "test-review-001" ... "test-review-100".
// Run from Classgrid_marketting:   node scripts/tests/seed-test-reviews.mjs
// Safe to run again: it replaces the same 100 documents, it never makes duplicates.
// Remove them afterwards with:     node scripts/tests/delete-test-reviews.mjs
import fs from 'node:fs'
import path from 'node:path'
import { createClient } from '@sanity/client'

function loadEnv() {
  const file = path.resolve(process.cwd(), '.env.local')
  if (!fs.existsSync(file)) return
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"]*)"?\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
}
loadEnv()

const { NEXT_PUBLIC_SANITY_PROJECT_ID: projectId, NEXT_PUBLIC_SANITY_DATASET: dataset, SANITY_API_WRITE_TOKEN: token } = process.env
if (!projectId || !dataset || !token) {
  console.error('Missing NEXT_PUBLIC_SANITY_PROJECT_ID, NEXT_PUBLIC_SANITY_DATASET or SANITY_API_WRITE_TOKEN in .env.local')
  process.exit(1)
}

const client = createClient({ projectId, dataset, token, apiVersion: '2024-01-01', useCdn: false })

const names = ['Aarav Sharma', 'Priya Patel', 'Rohan Mehta', 'Ananya Iyer', 'Kabir Singh', 'Meera Nair', 'Vihaan Gupta', 'Isha Desai', 'Arjun Reddy', 'Diya Kapoor']
const jobs = ['Student', 'Engineer', 'Founder', 'Designer', 'Teacher', 'Doctor', 'Accountant', 'Freelancer', 'Homemaker', 'Product Manager']
const features = ['Overall', 'Agent Mode', 'Project Mode', 'WhatsApp', 'Connected Apps', 'Schedules', 'Files & Reports', 'Research', 'AI Models']
const texts = [
  'Classgrid saves me hours every week. I ask once and the work gets done.',
  'The reminders and schedules are exactly what I needed to stay on track.',
  'It read my PDF, summarised it and made a Word file in one go.',
  'Very simple to use. I did not need any training to get started.',
  'The answers are clear and the tone is friendly. Highly recommended.',
  'I use it for research every day and the sources it gives are reliable.',
  'Connecting my apps took a minute, and now it handles my routine tasks.',
  'Good product overall. A few small things could be smoother, but I like it.',
]
const suggestions = ['', '', 'Please add more languages.', '', 'A dark mode toggle on the reviews page would be nice.', '']

const docs = Array.from({ length: 100 }, (_, i) => {
  const n = i + 1
  const id = `test-review-${String(n).padStart(3, '0')}`
  const rating = n % 10 === 0 ? 3 : n % 4 === 0 ? 4 : 5
  return {
    _id: id,
    _type: 'communityReview',
    name: `${names[i % names.length]} (test ${n})`,
    email: `${id}@example.com`,
    institution: jobs[i % jobs.length],
    rating,
    category: rating >= 5 ? 'best' : rating === 3 ? 'critical' : 'general',
    moduleName: features[i % features.length],
    reviewText: `${texts[i % texts.length]} [test review ${n}]`,
    positives: [],
    negatives: [],
    suggestion: suggestions[i % suggestions.length],
    adminReply: '',
    autoSendEmail: false,
    isFeatured: false,
    isVerified: n % 3 === 0,
    status: 'published',
    createdAt: new Date(Date.now() - n * 3600 * 1000).toISOString(),
  }
})

async function main() {
  for (let i = 0; i < docs.length; i += 50) {
    const tx = client.transaction()
    docs.slice(i, i + 50).forEach((d) => tx.createOrReplace(d))
    await tx.commit()
    console.log(`Saved ${Math.min(i + 50, docs.length)} / ${docs.length}`)
  }
  const count = await client.fetch('count(*[_type=="communityReview" && _id match "test-review-*" && status=="published"])')
  console.log(`Published test reviews in Sanity: ${count}`)

  for (const base of ['https://classgrid.in', 'http://localhost:3000']) {
    try {
      const r = await fetch(`${base}/api/reviews/refresh`, { method: 'POST', signal: AbortSignal.timeout(20000) })
      console.log(`Page refresh ${base}: ${r.status}`)
    } catch {
      console.log(`Page refresh ${base}: not reachable (skipped)`)
    }
  }
}

main().catch((e) => {
  console.error('Failed:', e.message)
  process.exit(1)
})
