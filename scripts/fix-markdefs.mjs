import { createClient } from '@sanity/client';

const client = createClient({
  projectId: "a4wk6kp5",
  dataset: "production",
  apiVersion: "2026-04-20",
  useCdn: false,
  token: "REMOVED",
});

async function fixMarkDefs() {
  console.log("Fetching all solutionModules...");
  const docs = await client.fetch(`*[_type == "solutionModule"]{_id, structuredSections}`);
  
  for (const doc of docs) {
    if (doc.structuredSections && doc.structuredSections.length > 0) {
      const fixedSections = doc.structuredSections.map(sec => {
        if (sec.content) {
          sec.content = sec.content.map(block => {
            if (block._type === 'block' && !block.markDefs) {
              return { ...block, markDefs: [] };
            }
            return block;
          });
        }
        return sec;
      });
      
      await client.patch(doc._id).set({ structuredSections: fixedSections }).commit();
      console.log(`✅ Fixed markDefs for ${doc._id}`);
    }
  }
  console.log("Done fixing markDefs!");
}

fixMarkDefs();
