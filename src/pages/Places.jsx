import { useSearchParams } from 'react-router-dom';
import { StatePick } from '../components/Atlas.jsx';
import Finder from '../components/Finder.jsx';
import { MAP, nameOf } from '../data/index.js';
import { useTitle } from '../lib/hooks.js';

export default function Places() {
  const [params, set] = useSearchParams();
  const code = MAP[params.get('state')] ? params.get('state') : null;
  const title = code ? `Every place we know in ${nameOf(code)}` : 'Find any place in India';
  useTitle(title);
  return (
    <section className="page wide">
      <header className="lead">
        <h1>{title}</h1>
        <p>Nearly 120,000 forts, temples, rivers, peaks, stations, towns and villages.</p>
        <StatePick value={code} onChange={(c) => set(c ? { state: c } : {}, { replace: true })} />
      </header>
      <Finder key={code ?? 'IN'} code={code} />
      <p className="fine">Places from Wikidata (CC0). Volunteers collect it, so some places are missing and some are in the wrong group. India has about 6.4 lakh villages; this list holds 74,523 of them.</p>
    </section>
  );
}
