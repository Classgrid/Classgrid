const { createClient } = require('@sanity/client');

const client = createClient({
  projectId: 'a4wk6kp5',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2023-05-03',
  token: 'REMOVED'
});

async function main() {
  try {
    const docId = '8FwD3bqpuDdPQOMh1q8t1q'; // The ID of the Cloudflare blog
    
    console.log(`Patching document ${docId} to update category...`);
    const res = await client
      .patch(docId)
      .set({ category: 'Milestone' })
      .commit();
      
    console.log('✅ Successfully updated category to "Milestone"!');
  } catch (err) {
    console.error('Error:', err.message);
  }
}

main();
