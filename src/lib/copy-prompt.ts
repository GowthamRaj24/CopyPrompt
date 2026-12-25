/**
 * Copy a prompt's full text. Card data only holds a 280-character
 * preview, so the full text comes from /api/prompts/<id>/text.
 *
 * Safari only allows clipboard writes inside the click, so where
 * ClipboardItem exists the fetch is handed to the clipboard as a
 * promise; elsewhere we fetch first and then write. Throws when the
 * full text can't be fetched, so callers never claim a partial copy.
 * Returns the full text, for callers that also open it in an AI tool.
 */
export async function copyFullPrompt(
  promptId: string,
  fallbackText: string,
): Promise<string> {
  // A preview shorter than the 280-char cap is already the whole prompt.
  const fetchText = async () => {
    if (fallbackText.length < 280) return fallbackText;
    const res = await fetch(`/api/prompts/${promptId}/text`);
    if (!res.ok) throw new Error(`prompt text ${res.status}`);
    return res.text();
  };

  if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    const text = fetchText();
    const blob = text.then((t) => new Blob([t], { type: "text/plain" }));
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
    return text;
  }
  const text = await fetchText();
  await navigator.clipboard.writeText(text);
  return text;
}
