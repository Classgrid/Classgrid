import { createClient } from "@sanity/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

// DO NOT RUN (2026-12-07). This script replaces the WHOLE page in Sanity with the old copy written below, which
// undoes every later fix (it has 4 protection methods and 6 section headings; the live page has 6 and 7). The page
// is edited in Sanity with patches on single fields only. Pass --i-know-this-overwrites-the-page to run it anyway.
if (!process.argv.includes("--i-know-this-overwrites-the-page")) {
  console.error("Stopped: this script overwrites the whole IP Protection page with an old copy. Patch single fields in Sanity instead.");
  process.exit(1);
}

const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN,
  useCdn: false,
});

async function patch() {
  try {
    console.log("Applying targeted patch...");
    await writeClient.patch("ip-protection-page-en")
      .set({
        "content.footerNote2": "© 2026 Classgrid. All rights reserved.",
        "content.p2_highlight": "Classgrid is a commercial SaaS product — not a research invention, hardware device, or algorithm that would typically require a patent.",
        "content.p5_quote": "Classgrid is a SaaS (Software-as-a-Service) product. Classgrid is not open source: the code is public to read, but all rights are reserved and it may not be copied, reused or redistributed without written permission. Classgrid's intellectual property is protected through copyright law (automatic), trade secrets (credentials and private settings), and trademark law (brand protection). Indian Patent Law (Section 3(k) of The Patents Act, 1970) explicitly excludes computer programs and business methods from patentability."
      })
      .commit();

    const doc = await writeClient.getDocument("ip-protection-page-en");
    const pm = doc.protectionMethods;
    
    // 4.2
    pm[1].description = "Classgrid's code is public, but some things are never shared: API keys and credentials, production server settings, user data, and internal business information. These are protected as trade secrets through:\n\n• Environment variable encryption for all API keys and credentials\n• Role-based access control within the development team\n• Non-disclosure agreements (NDAs) with any future employees or contractors";
    
    // 4.3
    pm[2].description = "\"Classgrid\" and the Classgrid logo are trademarks of Classgrid, used with the ™ symbol. They are not registered yet. As unregistered marks they are protected in India against passing off, a right that Section 27(2) of the Trade Marks Act, 1999 preserves. Classgrid may apply to register them (®) with the Trade Marks Registry.\n\nThe code being public gives no one the right to use the Classgrid name or logo.";
    
    // 4.4
    pm[3].description = "Classgrid's published legal documents protect both the company and its users:\n\n• Terms of Service — Governs usage of the platform\n• Privacy Policy — Governs data handling and DPDP Act compliance\n• Cookie Policy — Governs cookie and tracking behavior\n• Security Policy — Defines security practices and data protection measures\n• Disclaimer — Clarifies liability and informational content\n\nAll legal documents are publicly available at https://classgrid.in.";
    
    // 4.5
    pm[4].description = "If you believe that something published through Classgrid, such as a page or file a user made public, copies your work or misuses your trademark, write to support@classgrid.in with:\n\n• your name and contact details\n• the work or mark that is yours\n• the link to the content on Classgrid\n• a statement that you own the rights or act for the owner\n\nClassgrid reviews every report and removes or disables content that infringes.\n\nIf you find Classgrid's own code, name or logo used without permission, you can report it to the same address.";

    await writeClient.patch("ip-protection-page-en")
      .set({ protectionMethods: pm })
      .commit();

    const inv = doc.investorTable;
    inv[0].status = "✓ Automatic";
    inv[1].status = "✓ Active";
    inv[2].status = "✓ In use (™), not registered yet";
    inv[3].status = "✓ Published";
    inv[4].status = "✓ Published";

    await writeClient.patch("ip-protection-page-en")
      .set({ investorTable: inv })
      .commit();

    console.log("Patch complete!");
  } catch (error) {
    console.error("Error patching:", error);
  }
}

patch();
