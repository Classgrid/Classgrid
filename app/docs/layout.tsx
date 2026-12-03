import { DocsLayoutShell } from '@/components/docs/docs-layout-shell';
import { client } from '@/sanity/lib/client';
import './docs.css';

// (No time is set here: a docs page is kept for the site's day and built again at once when a doc is published in
// Sanity, by the webhook in app/api/sync-embeddings/route.ts. Until 2026-11-21 this file and the page said
// "revalidate = 0; // disabled caching for development", so every docs page was read from Sanity and its Markdown
// drawn on the server again on every single visit.)

async function getSidebarSections() {
  const query = `*[_type == "apiDoc" && docsVersion == "ai"] | order(coalesce(order, 999) asc, title asc) {
    title,
    "slug": slug.current,
    category
  }`;

  const docs = await client.fetch(query);

  // Define the desired order of categories and their display names
  const categoryOrder = [
    { id: 'getting-started', label: 'Getting Started' },
    // Classgrid has no modes (2026-12-03): the category keys say guide (they match the docs' category in Sanity)
    { id: 'agent-guide', label: 'AI agent' },
    { id: 'studio-guide', label: 'Side Pane' },
    { id: 'project-guide', label: 'Project' },
    { id: 'grids', label: 'Grids' },
    { id: 'whatsapp', label: 'WhatsApp' },
    { id: 'plugins', label: 'Plugins' },
    { id: 'mcp', label: 'MCP' },
    { id: 'account', label: 'Account' },
  ];
  
  const sectionsMap = new Map();
  
  // Initialize sections
  categoryOrder.forEach(cat => {
    sectionsMap.set(cat.id, { title: cat.label, items: [] });
  });

  // Group docs by category
  docs.forEach((doc: any) => {
    const cat = doc.category || 'getting-started';
    if (!sectionsMap.has(cat)) {
      sectionsMap.set(cat, {
        title: cat.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        items: []
      });
    }
    
    sectionsMap.get(cat).items.push({
      href: `/docs/${doc.slug}`,
      label: doc.title,
    });
  });

  // Convert map back to array, filtering out empty sections
  const sidebarSections = Array.from(sectionsMap.values()).filter(section => section.items.length > 0);
  
  return sidebarSections;
}

export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const sidebarSections = await getSidebarSections();
  return <DocsLayoutShell sidebarSections={sidebarSections}>{children}</DocsLayoutShell>;
}
