import { createClient } from '@sanity/client';

const client = createClient({
  projectId: "a4wk6kp5",
  dataset: "production",
  apiVersion: "2026-04-20",
  useCdn: false,
  token: "REMOVED",
});

async function cleanLegacyModules() {
  console.log("Fetching legacy 'module' documents to delete...");
  const legacyDocs = await client.fetch(`*[_type == "module"]{_id, title}`);
  
  if (legacyDocs.length === 0) {
    console.log("No legacy modules found. Everything is clean!");
    return;
  }
  
  console.log(`Found ${legacyDocs.length} legacy modules. Deleting them...`);
  
  for (const doc of legacyDocs) {
    try {
      await client.delete(doc._id);
      console.log(`🗑️ Deleted legacy module: ${doc.title || doc._id}`);
    } catch (err) {
      console.error(`❌ Failed to delete ${doc._id}:`, err.message);
    }
  }
  
  console.log("\nCleanup complete! Only the clean, empty solutionModules remain.");
}

cleanLegacyModules();
