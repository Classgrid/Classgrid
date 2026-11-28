import fs from "node:fs";
const env = fs.readFileSync(".env.local", "utf8");
const get = (k) => (env.match(new RegExp("^" + k + "=\"?([^\"\\r\\n]+)", "m")) || [])[1];
const base = `https://${get("NEXT_PUBLIC_SANITY_PROJECT_ID")}.api.sanity.io/v2024-01-01/data/mutate/${get("NEXT_PUBLIC_SANITY_DATASET")}`;
const ids = ["VxqEryj2QrvIKI1c4gqX2j", "VxqEryj2QrvIKI1c4gt8C1"];
const r = await fetch(base, {
  method: "POST",
  headers: { Authorization: "Bearer " + get("SANITY_API_WRITE_TOKEN"), "Content-Type": "application/json" },
  body: JSON.stringify({ mutations: ids.flatMap((id) => [{ delete: { id } }, { delete: { id: "drafts." + id } }]) }),
});
console.log("Delete status:", r.status);
for (const site of ["https://classgrid.in", "http://localhost:3000"]) {
  try {
    const x = await fetch(site + "/api/reviews/refresh", { method: "POST" });
    console.log("Page refresh", site + ":", x.status);
  } catch { console.log("Page refresh", site + ": not reachable"); }
}
