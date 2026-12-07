import { createClient } from "@sanity/client";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const writeClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2024-01-01",
  token: process.env.SANITY_API_WRITE_TOKEN || process.env.SANITY_API_READ_TOKEN,
  useCdn: false,
});

const enDoc = {
  _type: "ipProtectionPage",
  _id: "ip-protection-page-en",
  language: "en",
  content: {
    title: "Intellectual Property (IP) Protection Policy",
    subtitle: "Company: Classgrid Technologies • MSME Registration: UDYAM-MH-01-0308803 • Category: Services — Computer Programming Activities (NIC Code: 62011)",
    effective: "Effective Date: August 11, 2026",
    updated: "Last Updated: December 7, 2026",
    back: "Back to Classgrid",
    print: "Print",
    onThisPage: "On This Page",
    footerContact: "For any questions regarding Classgrid's intellectual property, licensing, or legal matters, please contact:",
    footerNote1: "This document is issued by Classgrid and may be updated from time to time. The latest version is always available on the Classgrid website: ",
    footerNote2: "© 2026 Classgrid. All rights reserved.",
    p1: "This document explains how Classgrid protects its intellectual property (IP) and why Classgrid has not sought a patent. It is written for users, partners, investors and anyone who wants to understand how Classgrid's IP is safeguarded. This page is for information only. It is not part of the Terms of Service, and where it differs from the Terms, the Terms apply.",
    p2: "Classgrid is a cloud-based AI agent that runs at chat.classgrid.in. It researches, works with files and code, runs schedules and reminders, works with connected apps, and can be called on WhatsApp. In Project, it builds and edits code projects with GitHub. Classgrid is not open source. Its main code repository is public so that anyone can read the code, but all rights are reserved: the code may not be copied, reused, modified or redistributed without Classgrid's written permission.",
    p2_highlight: "Classgrid is a commercial SaaS product — not a research invention, hardware device, or algorithm that would typically require a patent.",
    p3_1: "3.1 Computer Programs Are Not Patentable as Such in India",
    p3_1_desc: "Section 3(k) of the Patents Act, 1970 states that \"a mathematical or business method or a computer programme per se or algorithms\" are not patentable in India. Classgrid's core functionality is a computer program and a business method implemented in software, so it falls within this exclusion. In the United States, the 2014 Supreme Court ruling in Alice Corp. v. CLS Bank also significantly restricted software patents.",
    p3_1_outro: "",
    p3_2: "3.2 What Matters Is Execution, Not Patents",
    p3_2_desc: "In the SaaS industry, competitive advantage comes from:",
    p3_3: "",
    p3_3_desc: "",
    executionList: [
      "Speed of execution and iteration",
      "Quality of user experience",
      "Depth of features and integrations",
      "Customer trust and retention",
      "Brand recognition"
    ],
    p3_3_outro: "These cannot be patented. They are protected by being better, faster, and more reliable than alternatives.",
    p5_desc: "If someone asks \"Is Classgrid patented?\" or \"Is Classgrid open source?\", here is the simple answer:",
    p5_quote: "Classgrid is a SaaS (Software-as-a-Service) product. Classgrid's intellectual property is protected through copyright law (automatic), trade secrets (credentials and private settings), and trademark law (brand protection). Indian Patent Law (Section 3(k) of The Patents Act, 1970) explicitly excludes computer programs and business methods from patentability.",
    statusActive: "Active",
    statusNA: "Not Currently Pursued",
    statusNo: "No",
    legalBasis: "Legal Basis",
    tableCompany: "Company",
    tableType: "Type",
    tablePatented: "Patented Their Core Product?",
    tableMethod: "Protection Method",
    tableStatus: "Status"
  },
  sections: [
    { _key: "sec-1", id: "purpose", title: "1. Purpose of This Document", iconName: "BookOpen" },
    { _key: "sec-2", id: "what-is-classgrid", title: "2. What Is Classgrid?", iconName: "Shield" },
    { _key: "sec-3", id: "why-no-patent", title: "3. Why Classgrid Does Not Require a Patent", iconName: "FileText" },
    { _key: "sec-4", id: "how-protected", title: "4. How Classgrid Protects Its Intellectual Property", iconName: "Lock" },
    { _key: "sec-5", id: "summary-investors", title: "5. Summary for Users, Investors and Partners", iconName: "Landmark" },
    { _key: "sec-6", id: "contact", title: "6. Contact", iconName: "ExternalLink" }
  ],
  industryExamples: [],
  protectionMethods: [
    {
      _key: "pm-1",
      method: "4.1 Copyright Protection (Automatic)",
      status: "active",
      basis: "Copyright Act, 1957 + Berne Convention",
      description: "Under the Copyright Act, 1957 and the Berne Convention (international), all original source code, documentation, UI designs and content created by Classgrid are protected by copyright from the moment they are created. No registration is required, though registration can be pursued for additional legal enforcement.\n\nWhat is protected: all source code, database schemas, API designs, UI/UX designs, documentation, blog content, email templates and marketing materials.\nDuration (in India): the lifetime of the author + 60 years.\n\nPublic repository, not open source: Classgrid's main code repository (github.com/Classgrid/Classgrid_Agent) is public so that anyone can read the code. This does not make Classgrid open source. All rights are reserved by Classgrid. You may view the code. You may not copy, reuse, modify, redistribute or sell it, or build another product or service from it, in whole or in part, without Classgrid's written permission. Only the Classgrid team changes the official code.\n\nReporting Infringement: If you believe your copyright has been infringed by user content or hosted pages on Classgrid, please send a complaint to support@classgrid.in.",
      iconName: "Copyright"
    },
    {
      _key: "pm-2",
      method: "4.2 Trade Secrets",
      status: "active",
      basis: "Encrypted credentials, access control, NDAs",
      description: "Classgrid's code is public, but some things are never shared: API keys and credentials, production server settings, user data, and internal business information. These are protected as trade secrets through:\n\n• Environment variable encryption for all API keys and credentials\n• Role-based access control within the development team\n• Non-disclosure agreements (NDAs) with any future employees or contractors",
      iconName: "Lock"
    },
    {
      _key: "pm-3",
      method: "4.3 Trademark Protection",
      status: "active",
      basis: "Trade Marks Act, 1999 (unregistered mark; passing off)",
      description: "\"Classgrid\" and the Classgrid logo are trademarks of Classgrid, used with the ™ symbol. They are not registered yet. As unregistered marks they are protected in India against passing off, a right that Section 27(2) of the Trade Marks Act, 1999 preserves. Classgrid may apply to register them (®) with the Trade Marks Registry.\n\nThe code being public gives no one the right to use the Classgrid name or logo.",
      iconName: "Shield"
    },
    {
      _key: "pm-4",
      method: "4.4 Terms of Service and Legal Agreements",
      status: "active",
      basis: "classgrid.in/terms",
      description: "Classgrid's published legal documents protect both the company and its users:\n\n• Terms of Service — Governs usage of the platform\n• Privacy Policy — Governs data handling and DPDP Act compliance\n• Cookie Policy — Governs cookie and tracking behavior\n• Security Policy — Defines security practices and data protection measures\n• Disclaimer — Clarifies liability and informational content\n\nAll legal documents are publicly available at https://classgrid.in.",
      iconName: "FileText"
    }
  ],
  investorTable: [
    { _key: "inv-1", method: "Copyright", status: "? Automatic", basis: "Copyright Act, 1957 + Berne Convention" },
    { _key: "inv-2", method: "Trade Secrets", status: "? Active", basis: "Encrypted credentials, access control, NDAs" },
    { _key: "inv-3", method: "Trademark", status: "? In use (™), not registered yet", basis: "Trade Marks Act, 1999 (passing off)" },
    { _key: "inv-4", method: "Terms of Service", status: "? Published", basis: "classgrid.in/terms" },
    { _key: "inv-5", method: "Privacy Policy", status: "? Published", basis: "classgrid.in/privacy" }
  ]
};

async function upload() {
  try {
    console.log("Uploading English document...");
    await writeClient.createOrReplace(enDoc);
    
    console.log("Deleting Hindi and Marathi documents...");
    await writeClient.delete("ip-protection-page-hi").catch(() => {});
    await writeClient.delete("ip-protection-page-mr").catch(() => {});
    
    console.log("Upload complete!");
  } catch (error) {
    console.error("Error uploading:", error);
  }
}

upload();
