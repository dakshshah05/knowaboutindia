// Reads data/rulers.txt. The format is described at its top.
export function parseRulers(text) {
  const out = [];
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('//')) return;
    if (line.startsWith('# ')) {
      const [name, seat, about] = line.slice(2).split(' | ');
      return void out.push({ name, seat, about, rulers: [] });
    }
    const m = /^(-?\d+) (-?\d+) ([^|]+) \| (.+)$/.exec(line);
    if (!m || +m[1] > +m[2]) throw new Error(`Rulers line ${i + 1}: ${line}`);
    out.at(-1).rulers.push({ from: +m[1], to: +m[2], name: m[3], note: m[4] });
  });
  return out;
}

// "a | b | c" rows, with // for comments.
export const parseRows = (text) =>
  text.split(/\r?\n/).filter((l) => l.trim() && !l.startsWith('//')).map((l) => l.split('|').map((s) => s.trim()));

// "# heading" lines, each followed by its rows.
export function parseGroups(text) {
  const out = [];
  for (const row of parseRows(text)) {
    if (row[0].startsWith('# ')) out.push({ head: [row[0].slice(2), ...row.slice(1)], rows: [] });
    else out.at(-1).rows.push(row);
  }
  return out;
}
