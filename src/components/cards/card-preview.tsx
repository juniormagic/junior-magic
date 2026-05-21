"use client";

import { InlineMath, BlockMath } from "react-katex";
import { extractLatexSegments, processText } from "@/lib/render";

interface Props {
  content: string;
  className?: string;
}

export function CardPreview({ content, className }: Props) {
  if (!content) {
    return <span className="text-muted-foreground text-sm italic">Empty</span>;
  }

  const segments = extractLatexSegments(content);

  return (
    <div className={`leading-relaxed text-sm ${className ?? ""}`}>
      {segments.map((seg, i) => {
        if (seg.type === "latex-block") {
          return (
            <span key={i} className="block my-2 text-center overflow-x-auto">
              <BlockMath math={seg.content} errorColor="#ef4444" />
            </span>
          );
        }
        if (seg.type === "latex-inline") {
          return (
            <InlineMath key={i} math={seg.content} errorColor="#ef4444" />
          );
        }
        return (
          <span
            key={i}
            dangerouslySetInnerHTML={{ __html: processText(seg.content) }}
          />
        );
      })}
    </div>
  );
}
