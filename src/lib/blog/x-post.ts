/** The most X accepts in one post. */
export const X_POST_LIMIT = 280;

// X counts every link as this many characters, whatever its real length.
const X_LINK_LENGTH = 23;

// Characters X counts once: Latin letters with their diacritics, and common
// punctuation including typographic quotes. Everything else, such as emoji,
// counts twice.
const SINGLE_WEIGHT_RANGES = [
  [0, 4351],
  [8192, 8205],
  [8208, 8223],
  [8242, 8247],
] as const;

/** The length X counts for the post text followed by a space and the article link. */
export function xPostLength(text: string): number {
  let length = 0;
  for (const character of text.trim().normalize("NFC")) {
    const code = character.codePointAt(0) ?? 0;
    length += SINGLE_WEIGHT_RANGES.some(([from, to]) => code >= from && code <= to) ? 1 : 2;
  }
  return length + 1 + X_LINK_LENGTH;
}

/** The address that opens X with the post text and the article link already filled in. */
export function xIntentUrl(text: string, articleUrl: string): string {
  const url = new URL("https://x.com/intent/post");
  url.searchParams.set("text", text.trim());
  url.searchParams.set("url", articleUrl);
  return url.toString();
}
