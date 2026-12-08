/** Studio validation only. Do not reinterpret or inject HTML into published prose. */
export function validateEditorialBody(value: unknown): true | string {
  if (!Array.isArray(value)) return true;
  for (const block of value) {
    if (block?._type === 'image' && !block.asset?._ref) {
      return 'Upload or select the image before publishing, or remove the empty image block.';
    }
    if (block?._type !== 'block' || !Array.isArray(block.children)) continue;
    // Do not flag a writer illustrating Markdown inside a code span or code block.
    const text = block.children.map((span: { _type?: string; marks?: string[]; text?: string }) =>
      span?._type === 'span' && !span.marks?.includes('code') ? span.text ?? '' : ' ',
    ).join('');
    if (/!\[[^\]\n]*\]\(\.\.\/assets\/[^)\n]+\)/.test(text) ||
        (/^\s{0,3}#{1,6}\s+\S/m.test(text) && /\*\*[^*\n]+\*\*|\[[^\]\n]+\]\([^\s)]+\)/.test(text))) {
      return 'This body contains literal Markdown. Use Heading 2, bold, list and link controls, and insert screenshots as Image blocks. A local file path is not an uploaded image.';
    }
  }
  return true;
}