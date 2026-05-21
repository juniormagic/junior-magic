"use client";

import DOMPurify from "dompurify";

const LATEX_BLOCK_RE = /\$\$([\s\S]+?)\$\$/g;
const LATEX_INLINE_RE = /\$([^$\n]+?)\$/g;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function processMarkdown(text: string): string {
  return (
    text
      // Bold
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      // Italic
      .replace(/\*(.+?)\*/g, "<em>$1</em>")
      // Inline code
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      // Line breaks
      .replace(/\n/g, "<br/>")
  );
}

export function extractLatexSegments(text: string): Array<{
  type: "text" | "latex-block" | "latex-inline";
  content: string;
}> {
  const segments: Array<{
    type: "text" | "latex-block" | "latex-inline";
    content: string;
  }> = [];

  let lastIndex = 0;
  const blockMatches: Array<{ index: number; length: number; content: string; block: boolean }> = [];

  let m: RegExpExecArray | null;
  LATEX_BLOCK_RE.lastIndex = 0;
  while ((m = LATEX_BLOCK_RE.exec(text)) !== null) {
    blockMatches.push({ index: m.index, length: m[0].length, content: m[1], block: true });
  }
  LATEX_INLINE_RE.lastIndex = 0;
  while ((m = LATEX_INLINE_RE.exec(text)) !== null) {
    const overlaps = blockMatches.some(
      (bm) => m!.index >= bm.index && m!.index < bm.index + bm.length
    );
    if (!overlaps) {
      blockMatches.push({ index: m.index, length: m[0].length, content: m[1], block: false });
    }
  }

  blockMatches.sort((a, b) => a.index - b.index);

  for (const match of blockMatches) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", content: text.slice(lastIndex, match.index) });
    }
    segments.push({
      type: match.block ? "latex-block" : "latex-inline",
      content: match.content,
    });
    lastIndex = match.index + match.length;
  }
  if (lastIndex < text.length) {
    segments.push({ type: "text", content: text.slice(lastIndex) });
  }

  return segments;
}

export function sanitizeHtml(html: string): string {
  if (typeof window === "undefined") return html;
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ["b", "i", "em", "strong", "code", "br", "span", "p", "ul", "ol", "li"],
    ALLOWED_ATTR: ["class", "style"],
  });
}

export function processText(text: string): string {
  const md = processMarkdown(escapeHtml(text));
  return sanitizeHtml(md);
}

export function normalizeForComparison(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/\$\$[\s\S]+?\$\$/g, (m) => m.replace(/\s+/g, ""))
    .replace(/\$[^$\n]+?\$/g, (m) => m.replace(/[$ ]/g, ""))
    .replace(/\s+/g, " ");
}
