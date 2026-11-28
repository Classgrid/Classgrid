// A file's own icon, as the Classgrid app shows it (platform: StudioFilesView.tsx FileBadge): the Seti icon set,
// the same icons VS Code shows, in VS Code's Seti colours. The icon and its colour come from the file's name
// (page.tsx: the React mark, actions.ts: "TS", package.json: the {} mark).
import { themeIcons } from "seti-icons";

const setiIcon = themeIcons({
  blue: "#519aba",
  grey: "#4d5a5e",
  "grey-light": "#6d8086",
  green: "#8dc149",
  orange: "#e37933",
  pink: "#f55385",
  purple: "#a074c4",
  red: "#cc3e44",
  white: "#d4d7d6",
  yellow: "#cbcb41",
  ignore: "#41535b",
});

export function FileBadge({ name }: { name: string }) {
  const { svg, color } = setiIcon(name);
  return (
    <span
      aria-hidden
      className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-[18px] [&_svg]:fill-current"
      style={{ color }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
