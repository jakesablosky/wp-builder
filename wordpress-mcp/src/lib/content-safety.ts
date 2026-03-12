/**
 * Validates HTML content for unsafe patterns before sending to WordPress.
 * Rejects content containing script tags, event handlers, or javascript: URLs.
 * Also detects HTML entity encoded variants (&#106;avascript:, etc.).
 *
 * Exception: <script type="application/ld+json"> is allowed for JSON-LD structured data.
 * The type attribute MUST be the first attribute (prevents duplicate-type bypass attacks).
 */
export function validateContentSafety(content: string): void {
  // First decode HTML entities to catch bypass attempts
  const decoded = decodeHtmlEntities(content);

  const checks: Array<{ pattern: RegExp; message: string }> = [
    { pattern: /<script(?!\s+type\s*=\s*["']application\/ld\+json["'])[\s>/]/i, message: 'Content must not contain <script> tags (only <script type="application/ld+json"> is allowed)' },
    { pattern: /\bon(click|error|load|mouseover|mouseout|mousedown|mouseup|keydown|keyup|keypress|submit|change|focus|blur|input|abort|beforeunload|contextmenu|dblclick|drag|dragend|dragenter|dragleave|dragover|dragstart|drop|hashchange|message|mouseenter|mouseleave|mousemove|offline|online|pagehide|pageshow|popstate|resize|scroll|storage|touchstart|touchend|touchmove|unload|wheel)\s*=/i, message: 'Content must not contain event handler attributes (onclick, onerror, etc.)' },
    { pattern: /javascript\s*:/i, message: 'Content must not contain javascript: URLs' },
  ];

  for (const { pattern, message } of checks) {
    if (pattern.test(content) || pattern.test(decoded)) {
      throw new Error(`Content safety check failed: ${message}`);
    }
  }
}

/**
 * Decode HTML numeric entities (&#NNN; and &#xHH;) to their character equivalents.
 * This catches bypass attempts like &#106;avascript: → javascript:
 */
function decodeHtmlEntities(text: string): string {
  return text.replace(/&#x([0-9a-fA-F]+);/g, (_match, hex) =>
    String.fromCharCode(parseInt(hex, 16))
  ).replace(/&#(\d+);/g, (_match, dec) =>
    String.fromCharCode(parseInt(dec, 10))
  );
}
