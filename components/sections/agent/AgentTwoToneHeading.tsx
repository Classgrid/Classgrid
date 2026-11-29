import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type AgentTwoToneHeadingProps = {
  /** First line, in the heading colour */
  children: ReactNode;
  /** Second line, in the muted colour (always text that already exists in the section) */
  muted: ReactNode;
  as?: "h2" | "h3";
  className?: string;
};

// Section heading in two tones (the maritime.sh pattern): one heading, the first sentence in the heading colour and
// the second as a block line in the muted colour. Size from type-h2; a little more line height so the two tones
// read as two lines.
export function AgentTwoToneHeading({ children, muted, as: Tag = "h2", className }: AgentTwoToneHeadingProps) {
  return (
    <Tag className={cn("type-h2 leading-[1.2]! text-foreground", className)}>
      {children}
      <span className="block text-muted-foreground dark:text-white/50">{muted}</span>
    </Tag>
  );
}
