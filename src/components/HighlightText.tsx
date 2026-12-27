import type { ReactNode } from "react";

interface HighlightTextProps {
  text: string;
  ranges?: readonly [number, number][];
  query?: string;
}

export function HighlightText({ text, ranges, query }: HighlightTextProps) {
  let safeRanges = ranges ? [...ranges] : [];

  // For direct substring matches (including registration numbers), derive ranges
  // when Fuse.js did not provide character-level match positions.
  if (safeRanges.length === 0 && query?.trim()) {
    const needle = query.trim().toLocaleLowerCase();
    const haystack = text.toLocaleLowerCase();
    const start = haystack.indexOf(needle);
    if (start >= 0) safeRanges = [[start, start + needle.length - 1]];
  }

  if (safeRanges.length === 0) return <>{text}</>;

  const merged: [number, number][] = [];
  for (const [start, end] of safeRanges.sort((a, b) => a[0] - b[0])) {
    const previous = merged[merged.length - 1];
    if (previous && start <= previous[1] + 1) previous[1] = Math.max(previous[1], end);
    else merged.push([start, end]);
  }

  const parts: ReactNode[] = [];
  let cursor = 0;
  merged.forEach(([start, end], index) => {
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <mark key={`${start}-${index}`} className="rounded-sm bg-amber-100 px-0.5 text-inherit">
        {text.slice(start, end + 1)}
      </mark>,
    );
    cursor = end + 1;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}