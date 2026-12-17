import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import IndiaMap from '../components/IndiaMap.jsx';
import { CODES, CONTENT, HISTORY, nameOf } from '../data/index.js';
import { AROUND } from '../data/around.js';
import { SOUNDS } from '../data/sounds.js';
import { useTitle } from '../lib/hooks.js';
import { pause, play, useSound } from '../lib/sound.js';

const ROUNDS = 10;
const ASK = {
  name: { label: 'Names', text: (c) => `Where is ${nameOf(c)}?` },
  capital: { label: 'Capitals', text: (c) => `Which state or territory has ${CONTENT[c].capital} as its capital?` },
  past: {
    label: 'History',
    text: (c) => {
      // Leave out events that name the state in their own text.
      const word = nameOf(c).split(' ')[0];
      const good = HISTORY[c].events.filter((e) => !`${e.title} ${e.text}`.includes(word) && e.kind !== 's');
      const e = good[(CODES.indexOf(c) * 5) % good.length];
      return `Where did this happen? ${e.title}: ${e.text}`;
    },
  },
  look: { label: 'Photographs', text: () => 'Where was this filmed?' },
  hear: { label: 'Music', text: () => 'Where does this music come from?' },
};
// Chandigarh is the capital of three places, so it can't have one right answer.
// Two recordings were made in one place but sung all over India, or in France.
const SKIP = { capital: ['PB', 'HR', 'CH', 'DN', 'DD'], hear: ['AN', 'PY'] };
const pool = (mode) => CODES.filter((c) => !SKIP[mode]?.includes(c));
// A frame from the middle of the film. The cover picture often has the place's name on it.
const frameOf = (c) => `https://i.ytimg.com/vi/${AROUND[c][0].id}/hq2.jpg`;
const deal = (mode) => [...pool(mode)].map((c) => [Math.random(), c]).sort((a, b) => a[0] - b[0]).slice(0, ROUNDS).map(([, c]) => c);
const fresh = (mode) => ({ mode, deck: deal(mode), n: 0, score: 0, guess: null });

export default function Quiz() {
  useTitle('Map quiz');
  const [g, set] = useState(() => fresh('name'));
  const want = g.deck[g.n];
  const over = g.n >= ROUNDS;

  const pick = useCallback(
    (c) => set((s) => (s.guess || s.n >= ROUNDS ? s : { ...s, guess: c, score: s.score + (c === s.deck[s.n] ? 1 : 0) })),
    [],
  );
  const classFor = useCallback(
    (c) => (!g.guess ? 'quiz' : c === want ? 'right' : c === g.guess ? 'wrong' : 'quiz'),
    [g.guess, want],
  );

  return (
    <section className="page quiz-page">
      <div>
        <h1>Find it on the map</h1>
        <div className="seg" role="group" aria-label="Question type">
          {Object.entries(ASK).map(([m, a]) => (
            <button key={m} aria-pressed={g.mode === m} className={g.mode === m ? 'lit' : ''} onClick={() => set(fresh(m))}>{a.label}</button>
          ))}
        </div>
        <div className="ask" aria-live="polite">
          {over ? (
            <>
              <h2>You found {g.score} of {ROUNDS}</h2>
              <button className="pill solid" onClick={() => set(fresh(g.mode))}>Play again</button>
            </>
          ) : (
            <>
              <h2>{ASK[g.mode].text(want)}</h2>
              {g.mode === 'look' && <img className="clue" src={frameOf(want)} alt="A frame from a 360° film of the place" key={want} />}
              {g.mode === 'hear' && <Hear code={want} key={want} />}
              {g.guess && (
                <p>
                  {g.guess === want ? `Yes, that’s ${nameOf(want)}. ` : `That’s ${nameOf(g.guess)}. ${nameOf(want)} is the green one. `}
                  {g.mode === 'look' && `It shows ${AROUND[want][0].place}. `}
                  {g.mode === 'hear' && `You’re hearing “${SOUNDS[want].title}”. `}
                  <Link to={`/state/${want}`}>Read its history</Link>
                </p>
              )}
              {g.guess && <button className="pill solid" onClick={() => set({ ...g, n: g.n + 1, guess: null })}>{g.n === ROUNDS - 1 ? 'See your score' : 'Next question'}</button>}
            </>
          )}
        </div>
        <p className="fine">{over ? 'Ten new questions every time.' : `Question ${g.n + 1} of ${ROUNDS}. Score ${g.score}.`}</p>
      </div>
      <div className="quiz-map">
        <IndiaMap onPick={pick} classFor={classFor} slab labelFor={(c) => (g.guess ? nameOf(c) : `Region ${CODES.indexOf(c) + 1}`)} label="Blank map of India. Choose a region to answer." />
      </div>
    </section>
  );
}

// Plays without naming the recording, because the name gives the answer away.
function Hear({ code }) {
  const { state } = useSound(code);
  const on = state === 'on' || state === 'wait';
  useEffect(() => {
    play(code);
    return () => pause(false);
  }, [code]);
  return (
    <button className="pill" onClick={() => (on ? pause(false) : play(code))}>
      {{ wait: 'Loading…', on: 'Pause', failed: 'Didn’t load. Try again' }[state] ?? 'Play the music'}
    </button>
  );
}
