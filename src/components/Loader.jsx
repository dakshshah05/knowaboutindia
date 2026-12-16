import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import Chakra from './Chakra.jsx';

// Shown once per visit while the fonts arrive. Each spoke draws in turn.
export default function Loader() {
  const still = useReducedMotion();
  const [on, setOn] = useState(() => {
    try {
      return !still && !sessionStorage.getItem('seen');
    } catch {
      return false;
    }
  });
  useEffect(() => {
    if (!on) return;
    let live = true;
    const wait = new Promise((r) => setTimeout(r, 1150));
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]);
    Promise.all([wait, fonts]).then(() => {
      if (!live) return;
      sessionStorage.setItem('seen', '1');
      setOn(false);
    });
    return () => {
      live = false;
    };
  }, [on]);

  return (
    <AnimatePresence>
      {on && (
        <motion.div className="loader" exit={{ opacity: 0 }} transition={{ duration: 0.4, delay: 0.2 }} role="status" aria-label="Loading">
          <motion.div exit={{ scale: 9, rotate: 60 }} transition={{ duration: 0.6, ease: [0.6, 0, 0.8, 0.3] }}>
            <Chakra className="loader-mark" spokeClass="spoke-in" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
