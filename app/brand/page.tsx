import { buildPageMetadata } from "@/lib/metadata";
import { BrandHero } from "@/components/brand/BrandHero";
import { BrandLogos } from "@/components/brand/BrandLogos";
import { BrandNaming, BrandUsage } from "@/components/brand/BrandUsage";
import { BrandAbout, BrandColors, BrandType } from "@/components/brand/BrandColors";

export const metadata = buildPageMetadata({
  title: "Classgrid brand guidelines",
  description: "The Classgrid logo, colours and name, how to use them, and every file to download as SVG or PNG.",
  path: "/brand",
});

// The brand page: the logo on its grid and the brand kit, how to write our name, every logo file to copy or
// download (components/brand/assets.ts lists the files in public/brand), how to use the logo, our colours, our
// type, and a short text about Classgrid to paste.
export default function BrandGuidelinesPage() {
  return (
    <div className="bg-background text-foreground">
      <BrandHero />
      <BrandNaming />
      <BrandLogos />
      <BrandUsage />
      <BrandColors />
      <BrandType />
      <BrandAbout />
    </div>
  );
}
