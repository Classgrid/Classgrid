// The brand files a visitor can download from the brand page. They are real files in public/brand (made from the
// official logo in components/ui/ClassgridLogo.tsx), so every link here is a direct download.
//
// "dark" means: made to sit on a dark background (the logo's base shape is white).
// "light" means: made to sit on a light background (the logo's base shape is black).

export const BRAND_DIR = "/brand";

/** Everything in one file */
export const BRAND_KIT = { href: `${BRAND_DIR}/classgrid-brand-kit.zip`, name: "classgrid-brand-kit.zip" };

export type BrandAsset = {
  id: string;
  name: string;
  description: string;
  /** The picture shown on a dark and on a light background */
  preview: { dark: string; light: string };
  /** Files to download, by background. An asset with no SVG (the app icons) has only PNG. */
  svg?: { dark: string; light: string };
  png: { dark: string; light: string };
  /** A square icon file on a plate of its own colour: the preview rounds its corners, the way a phone does */
  squareIcon?: boolean;
};

export const BRAND_ASSETS: BrandAsset[] = [
  {
    id: "logo",
    name: "Logo",
    description: "The Classgrid mark on its own. Use it where space is tight, such as an app icon, an avatar or a logo grid.",
    preview: { dark: `${BRAND_DIR}/classgrid-logo-dark.svg`, light: `${BRAND_DIR}/classgrid-logo-light.svg` },
    svg: { dark: `${BRAND_DIR}/classgrid-logo-dark.svg`, light: `${BRAND_DIR}/classgrid-logo-light.svg` },
    png: { dark: `${BRAND_DIR}/classgrid-logo-dark.png`, light: `${BRAND_DIR}/classgrid-logo-light.png` },
  },
  {
    id: "wordmark",
    name: "Logo with name",
    description: "The mark with the name Classgrid beside it. Use this one wherever there is room for it.",
    preview: { dark: `${BRAND_DIR}/classgrid-wordmark-dark.svg`, light: `${BRAND_DIR}/classgrid-wordmark-light.svg` },
    svg: { dark: `${BRAND_DIR}/classgrid-wordmark-dark.svg`, light: `${BRAND_DIR}/classgrid-wordmark-light.svg` },
    png: { dark: `${BRAND_DIR}/classgrid-wordmark-dark.png`, light: `${BRAND_DIR}/classgrid-wordmark-light.png` },
  },
  {
    id: "mono",
    name: "One colour",
    description: "The mark in a single colour, white or black, for print, stamps and places where the colours cannot be used.",
    preview: { dark: `${BRAND_DIR}/classgrid-logo-white.svg`, light: `${BRAND_DIR}/classgrid-logo-black.svg` },
    svg: { dark: `${BRAND_DIR}/classgrid-logo-white.svg`, light: `${BRAND_DIR}/classgrid-logo-black.svg` },
    png: { dark: `${BRAND_DIR}/classgrid-logo-white.png`, light: `${BRAND_DIR}/classgrid-logo-black.png` },
  },
  {
    id: "app-icon",
    name: "Classgrid app icon",
    description: "The icon of the Classgrid desktop app.",
    preview: { dark: `${BRAND_DIR}/classgrid-app-icon.png`, light: `${BRAND_DIR}/classgrid-app-icon.png` },
    png: { dark: `${BRAND_DIR}/classgrid-app-icon.png`, light: `${BRAND_DIR}/classgrid-app-icon.png` },
  },
  {
    // The phone app's own icon: its logo file on its white icon background (classgrid-mobile, ic_launcher)
    id: "phone-icon",
    name: "Classgrid phone app icon",
    description: "The icon of the Classgrid app for phones. The file is square; a phone rounds the corners itself.",
    preview: { dark: `${BRAND_DIR}/classgrid-phone-app-icon.png`, light: `${BRAND_DIR}/classgrid-phone-app-icon.png` },
    png: { dark: `${BRAND_DIR}/classgrid-phone-app-icon.png`, light: `${BRAND_DIR}/classgrid-phone-app-icon.png` },
    squareIcon: true,
  },
  {
    id: "code-icon",
    name: "Classgrid Code icon",
    description: "The icon of Classgrid Code, our code editor.",
    preview: { dark: `${BRAND_DIR}/classgrid-code-icon.png`, light: `${BRAND_DIR}/classgrid-code-icon.png` },
    png: { dark: `${BRAND_DIR}/classgrid-code-icon.png`, light: `${BRAND_DIR}/classgrid-code-icon.png` },
  },
];
