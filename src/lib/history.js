export const KINDS = {
  s: 'Government',
  c: 'Conflict',
  a: 'Arts and faith',
  b: 'Building and industry',
  n: 'Nature',
  p: 'People',
};

// Parses the plain-text history files. The format is described at the top of
// data/history-north.txt.
export function parseHistory(text) {
  const out = {};
  let cur = null;
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('//')) return;
    const fail = (why) => {
      throw new Error(`History line ${i + 1}: ${why}: ${line}`);
    };
    if (line.startsWith('#')) {
      const m = /^# (\w\w) (\w+) (.+)$/.exec(line);
      if (!m) fail('bad state heading');
      cur = out[m[1]] = { script: m[2], native: m[3], eras: [], events: [] };
    } else if (line.startsWith('@')) {
      const m = /^@(-?\d+) ([^|]+) \| (.+?)(?: \[\+([A-Z,]+)\])?$/.exec(line);
      if (!m) fail('bad era');
      cur.eras.push({ from: +m[1], title: m[2], note: m[3], with: m[4] ? m[4].split(',') : [] });
    } else {
      const m = /^(-?\d+) ([scabnp]) ([^|]+) \| (.+)$/.exec(line);
      if (!m) fail('bad event');
      cur.events.push({ year: +m[1], kind: m[2], title: m[3], text: m[4] });
    }
  });
  for (const s of Object.values(out)) {
    s.events.sort((a, b) => a.year - b.year);
    s.eras.forEach((e, i) => (e.to = s.eras[i + 1]?.from ?? null));
  }
  return out;
}

export const parseIndia = (text) =>
  text
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith('//'))
    .map((l) => {
      const [y, ...t] = l.split(' | ');
      return { year: +y, text: t.join(' | ') };
    });

export const eraAt = (eras, y) => eras.findLast((e) => e.from <= y) ?? null;
export const lastAt = (events, y) => events.findLastIndex((e) => e.year <= y);

// Everyone whose term touches the given year. Terms are ['YYYY-MM', 'YYYY-MM' | '', name].
export const inOffice = (terms, y) =>
  terms.filter(([s, e]) => +s.slice(0, 4) <= y && (!e || +e.slice(0, 4) >= y));

export const PRIME_MINISTERS = [
  ['1947-08', '1964-05', 'Jawaharlal Nehru'],
  ['1964-05', '1964-06', 'Gulzarilal Nanda (acting)'],
  ['1964-06', '1966-01', 'Lal Bahadur Shastri'],
  ['1966-01', '1966-01', 'Gulzarilal Nanda (acting)'],
  ['1966-01', '1977-03', 'Indira Gandhi'],
  ['1977-03', '1979-07', 'Morarji Desai'],
  ['1979-07', '1980-01', 'Charan Singh'],
  ['1980-01', '1984-10', 'Indira Gandhi'],
  ['1984-10', '1989-12', 'Rajiv Gandhi'],
  ['1989-12', '1990-11', 'V. P. Singh'],
  ['1990-11', '1991-06', 'Chandra Shekhar'],
  ['1991-06', '1996-05', 'P. V. Narasimha Rao'],
  ['1996-05', '1996-06', 'Atal Bihari Vajpayee'],
  ['1996-06', '1997-04', 'H. D. Deve Gowda'],
  ['1997-04', '1998-03', 'I. K. Gujral'],
  ['1998-03', '2004-05', 'Atal Bihari Vajpayee'],
  ['2004-05', '2014-05', 'Manmohan Singh'],
  ['2014-05', '', 'Narendra Modi'],
];
