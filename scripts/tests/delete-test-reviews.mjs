// Deletes ONLY the test reviews made by seed-test-reviews.mjs (ids starting with "test-review-").
// Real reviews are never touched.
// Run from Classgrid_marketting:   node scripts/tests/delete-test-reviews.mjs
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

async function main() {
  const ids = await client.fetch('*[_type=="communityReview" && _id match "test-review-*"]._id')
  console.log(`Found ${ids.length} test reviews`)
  for (let i = 0; i < ids.length; i += 50) {
    const tx = client.transaction()
    ids.slice(i, i + 50).forEach((id) => tx.delete(id))
    await tx.commit()
  }
  const left = await client.fetch('count(*[_type=="communityReview" && _id match "test-review-*"])')
  console.log(`Deleted. Test reviews left: ${left}`)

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
