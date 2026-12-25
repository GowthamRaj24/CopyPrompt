/**
 * Split prompt text into plain runs and `{placeholder}` runs so the UI
 * can tint the blanks a reader has to fill in.
 *
 * A placeholder is `{...}` on one line, with no nested braces, at most
 * 160 characters inside. Anything else (JSON, code blocks, `{{ }}`
 * templates) stays plain text.
 */
export interface PromptSegment {
  text: string;
  ph: boolean;
}

const PLACEHOLDER = /\{[^{}\n]{1,160}\}/g;

export function splitPlaceholders(text: string): PromptSegment[] {
  const out: PromptSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(PLACEHOLDER)) {
    const start = m.index ?? 0;
    // Skip `{{x}}`-style templating: a brace right before or after.
    if (text[start - 1] === "{" || text[start + m[0].length] === "}") continue;
    if (start > last) out.push({ text: text.slice(last, start), ph: false });
    out.push({ text: m[0], ph: true });
    last = start + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), ph: false });
  return out;
}
