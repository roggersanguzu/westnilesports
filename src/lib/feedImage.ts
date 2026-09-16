/** Read publisher-supplied RSS artwork without fetching arbitrary article URLs. */
export function feedImage(xml: string, base: string): string {
  const decoded = xml.replace(/&lt;/gi,"<").replace(/&gt;/gi,">").replace(/&quot;/gi,'"').replace(/&amp;/gi,"&");
  const candidates = [
    ...decoded.matchAll(/<media:(?:content|thumbnail)\b[^>]*\burl=["']([^"']+)["']/gi),
    ...decoded.matchAll(/<enclosure\b(?=[^>]*type=["']image\/)[^>]*\burl=["']([^"']+)["']/gi),
    ...decoded.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi),
  ];
  for (const match of candidates) {
    try {
      const url = new URL(match[1],base);
      // Kawowo's RSS image proxy can return 404 while its original upload works.
      if (/^i[0-3]\.wp\.com$/.test(url.hostname) && url.pathname.startsWith("/kawowo.com/wp-content/uploads/")) return `https:/${url.pathname}`;
      if(url.protocol === "https:" && !url.username && !url.password && !/\.(?:svg|gif)(?:$|\?)/i.test(url.pathname)) return url.href;
    } catch { /* Ignore malformed publisher markup. */ }
  }
  return "";
}
