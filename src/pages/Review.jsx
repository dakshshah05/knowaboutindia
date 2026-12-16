import { useState } from 'react';
import { useTitle } from '../lib/hooks.js';

// EmailJS identifiers are public by design: they can only send this one template.
const MAIL = { service: 'service_bk5kuhv', template: 'template_lkiscwh', key: 'gwlmzdC3exS0EExIg', to: 'daksh.kumar@bcah.christuniversity.in' };

export default function Review() {
  useTitle('Review');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [state, setState] = useState('idle');

  const send = async (e) => {
    e.preventDefault();
    if (!rating) return setState('norating');
    setState('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.send(MAIL.service, MAIL.template, { rating, comment, to_email: MAIL.to }, { publicKey: MAIL.key });
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <section className="page narrow">
        <h1>Thanks, your review was sent</h1>
        <button className="pill" onClick={() => { setState('idle'); setRating(0); setComment(''); }}>Write another</button>
      </section>
    );
  }
  return (
    <section className="page narrow">
      <h1>How was the trip?</h1>
      <form className="review" onSubmit={send}>
        <fieldset>
          <legend>Your rating</legend>
          <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
              <label key={n} className={n <= rating ? 'on' : ''}>
                <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => { setRating(n); setState('idle'); }} />
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7Z" /></svg>
                <span className="sr">{n} {n === 1 ? 'star' : 'stars'}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label htmlFor="cm">What worked, and what didn’t?
          <textarea id="cm" rows="5" value={comment} onChange={(e) => setComment(e.target.value)} required />
        </label>
        <button className="pill solid" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send review'}</button>
        <p role="alert">
          {state === 'norating' && 'Choose a star rating first.'}
          {state === 'failed' && 'The review didn’t send. Check your connection and try again.'}
        </p>
      </form>
    </section>
  );
}
