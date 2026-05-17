import { createClient } from '@sanity/client';

const client = createClient({
  projectId: 'a4wk6kp5',
  dataset: 'production',
  apiVersion: '2026-03-30',
  token: 'REMOVED',
  useCdn: false,
});

async function run() {
  console.log('🗑️  Deleting all caseStudy documents...');
  const docs = await client.fetch(`*[_type == "caseStudy"]{ _id, title }`);
  if (!docs.length) { console.log('✅ No case studies found — already clean.'); return; }
  for (const doc of docs) {
    await client.delete(doc._id);
    console.log(`🗑️  Deleted: ${typeof doc.title === 'string' ? doc.title : doc._id}`);
  }
  console.log('✅ All case studies deleted. Sanity is clean.');
}

run();
