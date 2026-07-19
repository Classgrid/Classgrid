const { createClient } = require('next-sanity');

const client = createClient({
  projectId: "a4wk6kp5",
  dataset: "production",
  apiVersion: "2023-01-01",
  token: "REMOVED",
  useCdn: false
});

async function main() {
  const query = `*[_type == "homePage"]`;
  const homePages = await client.fetch(query);
  
  if (homePages.length > 0) {
    const home = homePages[0];
    console.log("Current Sanity Social Links:", JSON.stringify(home.footerSocialLinks, null, 2));
  } else {
    console.log("No homepage found in Sanity");
  }
}

main().catch(console.error);
