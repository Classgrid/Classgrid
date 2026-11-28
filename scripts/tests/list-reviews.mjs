import fs from "node:fs";
const env = fs.readFileSync(".env.local", "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=\"?([^\"\\r\\n]+)", "m")) || [])[1];
const url = `https://${get("NEXT_PUBLIC_SANITY_PROJECT_ID")}.api.sanity.io/v2024-01-01/data/query/${get("NEXT_PUBLIC_SANITY_DATASET")}?query=` +
  encodeURIComponent('*[_type=="communityReview"]{_id,name,institution,status,_createdAt}');
const r = await fetch(url, { headers: { Authorization: "Bearer " + get("SANITY_API_WRITE_TOKEN") } });
const j = await r.json();
console.log(JSON.stringify(j.result, null, 1));
