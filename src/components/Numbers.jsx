import { useEffect, useRef, useState } from 'react';
import { Chart, Filler, LineController, LineElement, LinearScale, PointElement, Tooltip } from 'chart.js';
import { CODES, STATS, nameOf } from '../data/index.js';
import { METRICS, formatValue, seriesFor, valueAt } from '../lib/stats.js';
import { LAST } from '../lib/time.js';
import { useTheme } from '../lib/hooks.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Filler);

const marker = {
  id: 'marker',
  afterDatasetsDraw(chart, _, { year, colour }) {
    const { ctx, chartArea: a, scales } = chart;
    if (year < scales.x.min || year > scales.x.max) return;
    const x = scales.x.getPixelForValue(year);
    ctx.save();
    ctx.strokeStyle = colour;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, a.top);
    ctx.lineTo(x, a.bottom);
    ctx.stroke();
    ctx.restore();
  },
};

const BASIS = {
  measured: (v, y, m) => (m === 'gsdp' ? `Published figure for ${y}–${String(y + 1).slice(2)}` : `Measured in ${y}`),
  estimate: (v) => `Estimated from the figures on either side, the last in ${v.from}`,
  latest: (v) => `Latest figure, from ${v.from}`,
  projection: () => 'Projected, because the last census was in 2011',
};

export default function Numbers({ code, year, onYear }) {
  const canvas = useRef(null);
  const chart = useRef(null);
  const [metric, setMetric] = useState('pop');
  const [other, setOther] = useState('');
  const [theme] = useTheme();
  const usable = Object.keys(METRICS).filter((m) => seriesFor(STATS, code, m).length > 0);
  const m = usable.includes(metric) ? metric : 'pop';
  const rival = other !== code ? other : '';
  const now = valueAt(STATS, code, m, year);
  const then = rival && valueAt(STATS, rival, m, year);
  const first = seriesFor(STATS, code, m)[0].x;

  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const v = (n) => css.getPropertyValue(n).trim();
    const line = (c, colour, fill) => ({
      label: nameOf(c),
      data: seriesFor(STATS, c, m),
      borderColor: colour,
      backgroundColor: fill ? `${colour}22` : colour,
      pointBackgroundColor: colour,
      fill,
      borderWidth: 2.5,
      pointRadius: 3.5,
      pointHoverRadius: 7,
      tension: 0.25,
    });
    chart.current = new Chart(canvas.current, {
      type: 'line',
      data: { datasets: [line(code, v('--line-a'), true), ...(rival ? [line(rival, v('--line-b'), false)] : [])] },
      plugins: [marker],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 600 },
        interaction: { mode: 'nearest', axis: 'x', intersect: false },
        onClick: (_, hit) => hit[0] && onYear(hit[0].element.$context.raw.x),
        scales: {
          x: { type: 'linear', min: first, max: LAST, grid: { display: false }, border: { color: v('--rule') }, ticks: { color: v('--soft'), maxTicksLimit: 7, callback: (y) => String(y), font: { family: 'Anek Latin Variable', size: 13 } } },
          y: { beginAtZero: m !== 'sex', grid: { color: v('--rule') }, border: { display: false }, ticks: { color: v('--soft'), maxTicksLimit: 5, callback: (n) => formatValue(m, n).replace(/\.00(?= )/, ''), font: { family: 'Anek Latin Variable', size: 13 } } },
        },
        plugins: {
          marker: { year, colour: v('--pink') },
          tooltip: {
            backgroundColor: v('--ink-block'), padding: 10, cornerRadius: 8, displayColors: false,
            titleFont: { family: 'Anek Latin Variable', size: 14 }, bodyFont: { family: 'Anek Latin Variable', size: 14 },
            callbacks: { title: ([t]) => String(t.raw.x), label: (t) => `${t.dataset.label}: ${formatValue(m, t.raw.y)}` },
          },
        },
      },
    });
    return () => chart.current.destroy();
    // `year` is left out on purpose: the next effect moves the marker without a rebuild.
  }, [code, m, rival, theme, first, onYear]);

  useEffect(() => {
    chart.current.options.plugins.marker.year = year;
    chart.current.update('none');
  }, [year]);

  return (
    <section className="numbers" aria-labelledby="num-h">
      <h2 id="num-h">Life in numbers</h2>
      <div className="seg" role="group" aria-label="Figure to show">
        {usable.map((k) => (
          <button key={k} aria-pressed={k === m} className={k === m ? 'lit' : ''} onClick={() => setMetric(k)}>{METRICS[k].label}</button>
        ))}
      </div>
      <div className="num-now">
        {now ? (
          <p>
            <strong>{formatValue(m, now.value)}</strong>
            <span>{METRICS[m].about}. {BASIS[now.basis](now, year, m)}.</span>
          </p>
        ) : (
          <p>
            <strong className="none">Not counted yet</strong>
            <span>Figures for this start in {first}. <button className="link" onClick={() => onYear(first)}>Go to {first}</button></span>
          </p>
        )}
        {then && (
          <p className="rival">
            <strong>{formatValue(m, then.value)}</strong>
            <span>{nameOf(rival)}</span>
          </p>
        )}
      </div>
      <div className="chart">
        <canvas ref={canvas} role="img" aria-label={`${METRICS[m].label} of ${nameOf(code)} from ${first}`} />
      </div>
      <label className="versus">
        Compare with
        <select value={rival} onChange={(e) => setOther(e.target.value)}>
          <option value="">no one</option>
          {CODES.filter((c) => c !== code && seriesFor(STATS, c, m).length).map((c) => <option key={c} value={c}>{nameOf(c)}</option>)}
        </select>
      </label>
      {code === 'AP' && (m === 'pop' || m === 'density') && <p className="fine">Figures before 2014 include Telangana.</p>}
      {code === 'JK' && <p className="fine">Figures include Ladakh.</p>}
    </section>
  );
}
