import React from 'react';
import { ClassgridLogo } from '@/components/ui/ClassgridLogo';
import { SectionAccentBar } from '@/components/ui/section-accent-bar';

export default function BrandGuidelinesPage() {
  // The two logo colours (emerald and orange) never change. The dark surfaces are the dark theme in globals.css,
  // which is Classgrid Studio mode's own (owner, 2026-11-28): page #121212, cards #1e1e1e, side areas #181818.
  const brandColors = [
    { name: 'Dark Background', hex: '#121212', text: 'text-white' },
    { name: 'Primary Emerald', hex: '#34d399', text: 'text-black' },
    { name: 'Classgrid Orange', hex: '#f97316', text: 'text-white' },
    { name: 'Card Surface', hex: '#1e1e1e', text: 'text-white' },
    { name: 'Muted Accent', hex: '#181818', text: 'text-white' },
  ];

  // Light mode colors (same values as the light theme in globals.css)
  const lightBrandColors = [
    { name: 'Light Background', hex: '#fbfbf8', text: 'text-black' },
    { name: 'Light Text', hex: '#000000', text: 'text-white' },
    { name: 'Light Side Surface', hex: '#f8f8f4', text: 'text-black' },
    { name: 'Light Muted', hex: '#f1f1ef', text: 'text-black' },
    { name: 'Light Hover', hex: '#eaeaea', text: 'text-black' },
    { name: 'Light Card', hex: '#ffffff', text: 'text-black' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-12 font-sans selection:bg-[#34d399] selection:text-black flex flex-col items-center">
      <div className="max-w-4xl mx-auto space-y-16 flex flex-col items-center text-center w-full">
        {/* Header */}
        <header className="space-y-6 flex flex-col items-center">
          <div className="flex flex-col items-center">
            <SectionAccentBar align="center" />
            <h1 className="text-5xl font-bold tracking-tight">Visual Identity</h1>
          </div>
          <p className="text-muted-foreground dark:text-zinc-200 text-lg max-w-3xl leading-relaxed mt-2">
            Classgrid is the agentic platform for everyday work. Our visual language is engineered for speed, focus, and seamless user experiences. By pairing deep, immersive dark-mode aesthetics with vibrant, energetic accents, our brand identity feels premium, enterprise-ready, and effortlessly intuitive.
          </p>
        </header>

        <hr className="border-border w-full" />

        {/* Logo Section */}
        <section className="space-y-8 w-full flex flex-col items-center">
          <h2 className="text-2xl font-semibold">Official Logo</h2>
          <div className="bg-card border border-border shadow-sm rounded-md w-80 h-80 flex items-center justify-center mx-auto">
            <ClassgridLogo className="w-72 h-72 text-foreground dark:text-white" />
          </div>
        </section>

        {/* Colors Section */}
        <section className="space-y-8 w-full flex flex-col items-center">
          <h2 className="text-2xl font-semibold">Color Palette</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-left w-full">
            {brandColors.map((color) => (
              <div 
                key={color.hex}
                className="group relative rounded-md overflow-hidden border border-border shadow-sm transition-all hover:border-foreground/20"
              >
                <div 
                  className="h-32 w-full transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-4 bg-muted space-y-1">
                  <h3 className="font-medium text-foreground dark:text-gray-200">{color.name}</h3>
                  <div className="flex items-center justify-between">
                    <code className="text-[#34d399] font-mono text-sm">{color.hex}</code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Light Mode Colors Section */}
        <section className="space-y-8 w-full flex flex-col items-center">
          <h2 className="text-2xl font-semibold">Light Mode Colors</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-left w-full">
            {lightBrandColors.map((color) => (
              <div
                key={color.hex}
                className="group relative rounded-md overflow-hidden border border-border shadow-sm transition-all hover:border-foreground/20"
              >
                <div
                  className="h-32 w-full transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-4 bg-muted space-y-1">
                  <h3 className="font-medium text-foreground dark:text-gray-200">{color.name}</h3>
                  <div className="flex items-center justify-between">
                    <code className="text-[#34d399] font-mono text-sm">{color.hex}</code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
}
