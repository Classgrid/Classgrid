import type { Metadata } from "next";

import { YearInClassgrid } from "@/components/year/YearInClassgrid";

export const metadata: Metadata = {
  title: "Year in Classgrid 2026",
  description: "Classgrid's 2026 in numbers: 94 desktop releases in 7 weeks, 21 new models, Remote PC, helpers and voice mode.",
  alternates: { canonical: "https://classgrid.in/year-in-classgrid" },
};

// The neutral look: Classgrid's own light and dark colours
export default function YearInClassgridPage() {
  return <YearInClassgrid look="neutral" />;
}
