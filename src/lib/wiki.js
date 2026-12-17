// Reads Wikipedia's plain-text extract and splits it into chapters.
const SPECIAL = {
  AN: 'History of the Andaman Islands', CH: 'Chandigarh', DD: 'Daman and Diu', DN: 'Dadra and Nagar Haveli', JK: 'History of Kashmir', LA: 'Ladakh', LD: 'Lakshadweep',
};
export const articleFor = (code, name) => SPECIAL[code] ?? `History of ${name}`;
export const articleUrl = (title) =>
  `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exsectionformat=wiki&redirects=1&format=json&formatversion=2&origin=*&titles=${encodeURIComponent(title)}`;

const SKIP = /^(see also|references|notes|footnotes|citations|sources|bibliography|further reading|external links|gallery|works cited|explanatory notes)$/i;

export function chapters(text, onlyHistory) {
  const out = [{ title: 'Overview', level: 2, parts: [] }];
  let skip = 0;
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const h = /^(={2,6})\s*(.+?)\s*\1$/.exec(line);
    if (h) {
      const level = h[1].length;
      if (skip && level > skip) continue;
      skip = SKIP.test(h[2]) ? level : 0;
      if (skip) continue;
      if (level === 2) out.push({ title: h[2], level, parts: [] });
      else out.at(-1).parts.push({ head: h[2] });
    } else if (!skip) out.at(-1).parts.push({ text: line });
  }
  let list = out.map((c) => ({ ...c, parts: c.parts.filter((p, i, a) => p.text || a[i + 1]?.text) })).filter((c) => c.parts.some((p) => p.text));
  if (onlyHistory) {
    const just = list.filter((c) => /histor|etymolog|overview/i.test(c.title));
    if (just.length > 1) list = just;
  }
  return list.map((c) => ({ ...c, years: yearsIn(c.parts.map((p) => p.text ?? '').join(' ')) }));
}

// The span of years a passage talks about, leaving out stray outliers.
export function yearsIn(text) {
  const found = [];
  for (const m of text.matchAll(/\b(\d{1,4})\s*(BCE|BC)\b/g)) found.push(-m[1]);
  for (const m of text.matchAll(/\b(1\d{3}|20[0-2]\d)\b(?!\s*(?:BCE|BC|km|m\b|ft|mi))/g)) found.push(+m[1]);
  for (const m of text.matchAll(/\b(\d{3})\s*(?:CE|AD)\b/g)) found.push(+m[1]);
  if (!found.length) return null;
  found.sort((a, b) => a - b);
  const cut = found.length > 8 ? Math.floor(found.length * 0.1) : 0;
  return [found[cut], found[found.length - 1 - cut]];
}
