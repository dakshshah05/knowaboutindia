import { useId, useState } from 'react';
import { nameOf, searchStates, HISTORY } from '../data/index.js';

export default function StateSearch({ onPick }) {
  const id = useId();
  const [text, setText] = useState('');
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const found = searchStates(text).slice(0, 6);
  const show = open && text.trim() !== '';

  const choose = (code) => {
    setText('');
    setOpen(false);
    onPick(code);
  };
  const key = (e) => {
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Enter' && found[at]) choose(found[at]);
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && found.length) {
      e.preventDefault();
      setAt((at + step + found.length) % found.length);
    }
  };

  return (
    <div className="search">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13Zm5 11.5L21 21" /></svg>
      <input
        type="text"
        role="combobox"
        value={text}
        placeholder="Find a state"
        aria-label="Find a state"
        aria-expanded={show}
        aria-controls={id}
        aria-activedescendant={show && found[at] ? `${id}-${found[at]}` : undefined}
        autoComplete="off"
        onChange={(e) => { setText(e.target.value); setAt(0); setOpen(true); }}
        onKeyDown={key}
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
      />
      {show && (
        <ul id={id} role="listbox">
          {found.map((c, i) => (
            <li
              key={c}
              id={`${id}-${c}`}
              role="option"
              aria-selected={i === at}
              onPointerDown={(e) => { e.preventDefault(); choose(c); }}
              onPointerEnter={() => setAt(i)}
            >
              {nameOf(c)} <span lang="und">{HISTORY[c].native}</span>
            </li>
          ))}
          {!found.length && <li className="none">No state matches “{text}”. Try its capital.</li>}
        </ul>
      )}
    </div>
  );
}
