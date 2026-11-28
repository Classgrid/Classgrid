import React from 'react';
import { ClassgridLogo } from '@/components/ui/ClassgridLogo';
import { SectionAccentBar } from '@/components/ui/section-accent-bar';

export default function BrandGuidelinesPage() {
  // The site's main colours are the neutral light and dark colours of the app's Studio mode (the same values as
  // the themes in globals.css). Primary is the page background and secondary is the side areas, in each mode.
  const brandColors = [
    { name: 'Primary (page background)', hex: '#121212', text: 'text-white' },
    { name: 'Secondary (side areas)', hex: '#181818', text: 'text-white' },
    { name: 'Card Surface', hex: '#1e1e1e', text: 'text-white' },
    { name: 'Hover and Selected', hex: '#262626', text: 'text-white' },
    { name: 'Text', hex: '#ffffff', text: 'text-black' },
    { name: 'Muted Text', hex: '#ededed', text: 'text-black' },
  ];

  const lightBrandColors = [
    { name: 'Primary (page background)', hex: '#fbfbf8', text: 'text-black' },
    { name: 'Secondary (side areas)', hex: '#f8f8f4', text: 'text-black' },
    { name: 'Card Surface', hex: '#ffffff', text: 'text-black' },
    { name: 'Hover and Selected', hex: '#eaeaea', text: 'text-black' },
    { name: 'Text', hex: '#000000', text: 'text-white' },
    { name: 'Muted Text', hex: '#6b7280', text: 'text-white' },
  ];

  // The logo's two colours. They are not main colours: they belong to the logo, and to a rare highlight that
  // truly needs a colour.
  const logoColors = [
    { name: 'Logo Emerald', hex: '#34d399', text: 'text-black' },
    { name: 'Logo Orange', hex: '#f97316', text: 'text-white' },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground p-12 font-sans flex flex-col items-center">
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
          <h2 className="text-2xl font-semibold">Dark Mode Colors</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-left w-full">
            {brandColors.map((color) => (
              <div 
                key={color.name}
                className="group relative rounded-md overflow-hidden border border-border shadow-sm transition-all hover:border-foreground/20"
              >
                <div 
                  className="h-32 w-full transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-4 bg-muted space-y-1">
                  <h3 className="font-medium text-foreground dark:text-gray-200">{color.name}</h3>
                  <div className="flex items-center justify-between">
                    <code className="text-muted-foreground font-mono text-sm">{color.hex}</code>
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
                key={color.name}
                className="group relative rounded-md overflow-hidden border border-border shadow-sm transition-all hover:border-foreground/20"
              >
                <div
                  className="h-32 w-full transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-4 bg-muted space-y-1">
                  <h3 className="font-medium text-foreground dark:text-gray-200">{color.name}</h3>
                  <div className="flex items-center justify-between">
                    <code className="text-muted-foreground font-mono text-sm">{color.hex}</code>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Logo Colors Section */}
        <section className="space-y-8 w-full flex flex-col items-center">
          <div className="space-y-3">
            <h2 className="text-2xl font-semibold">Logo Colors</h2>
            <p className="text-muted-foreground max-w-2xl">
              These two colours belong to the logo. They are not main colours of the site or the app: use them only in
              the logo, or for a rare highlight that truly needs a colour.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 text-left w-full">
            {logoColors.map((color) => (
              <div
                key={color.name}
                className="group relative rounded-md overflow-hidden border border-border shadow-sm transition-all hover:border-foreground/20"
              >
                <div
                  className="h-32 w-full transition-transform group-hover:scale-105"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-4 bg-muted space-y-1">
                  <h3 className="font-medium text-foreground dark:text-gray-200">{color.name}</h3>
                  <div className="flex items-center justify-between">
                    <code className="text-muted-foreground font-mono text-sm">{color.hex}</code>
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
