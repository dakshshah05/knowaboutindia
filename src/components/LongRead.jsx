import { useEffect, useMemo, useRef, useState } from 'react';
import { useJson } from '../lib/hooks.js';
import { articleFor, articleUrl, chapters } from '../lib/wiki.js';
import { wikiUrl } from '../lib/archive.js';
import { yearLabel } from '../lib/time.js';

// Wikipedia's full account, fetched live so it stays current and stays credited.
export default function LongRead({ code, name, year }) {
  const holder = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const w = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px' });
    w.observe(holder.current);
    return () => w.disconnect();
  }, []);
  return (
    <section className="long" aria-labelledby="long-h" ref={holder}>
      <h2 id="long-h">The full story</h2>
      {near ? <Article code={code} name={name} year={year} /> : <p>Loading the article…</p>}
    </section>
  );
}

function Article({ code, name, year }) {
  const want = articleFor(code, name);
  const { data, error, retry } = useJson(articleUrl(want));
  const page = data?.query?.pages?.[0];
  const list = useMemo(() => (page?.extract ? chapters(page.extract, !/history/i.test(page.title)) : []), [page]);
  const [at, setAt] = useState(0);
  const body = useRef(null);
  const match = useMemo(() => {
    let best = -1;
    let size = Infinity;
    list.forEach((c, i) => {
      if (c.years && c.years[0] <= year && c.years[1] >= year && c.years[1] - c.years[0] < size) [best, size] = [i, c.years[1] - c.years[0]];
    });
    return best;
  }, [list, year]);
  const open = (i) => {
    setAt(i);
    body.current?.scrollTo({ top: 0 });
  };
  if (error) return <p>Wikipedia didn’t answer. <button className="link" onClick={retry}>Try again</button></p>;
  if (!data) return <p>Loading the article…</p>;
  if (!list.length) return <p>Wikipedia has no separate history article for {name}. <a href={wikiUrl(name)}>Read its main page</a>.</p>;
  const c = list[Math.min(at, list.length - 1)];
  return (
    <>
      <div className="long-grid">
        <nav aria-label="Chapters" data-own-scroll>
          {list.map((x, i) => (
            <button key={i} aria-current={i === at ? 'true' : undefined} className={i === match ? 'now' : ''} onClick={() => open(i)}>
              <span>{x.title}</span>
              {x.years && <small>{x.years[0] === x.years[1] ? yearLabel(x.years[0]) : `${yearLabel(x.years[0])} to ${yearLabel(x.years[1])}`}</small>}
            </button>
          ))}
        </nav>
        <article ref={body} tabIndex={0} data-own-scroll aria-label={c.title}>
          <h3>{c.title}</h3>
          {c.parts.map((p, i) => (p.head ? <h4 key={i}>{p.head}</h4> : <p key={i}>{p.text}</p>))}
          {at < list.length - 1 && <button className="pill solid" onClick={() => open(at + 1)}>Next: {list[at + 1].title}</button>}
        </article>
      </div>
      <p className="fine">
        Text from Wikipedia, “<a href={wikiUrl(page.title)}>{page.title}</a>”, by its contributors, under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. The dot marks the chapter closest to {yearLabel(year)}.
      </p>
    </>
  );
}
