import { useEffect, useRef, useState } from 'react';
import { animate, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import * as m from 'motion/react-m';
import { ApiError, sendLetter, wakeServer } from '../../lib/api.js';
import { duration, ease } from '../../lib/motion.js';
import ContactLinks from './ContactLinks.jsx';
import Letter from './Letter.jsx';
import SentLetter from './SentLetter.jsx';
import './connect.css';

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

// How far each finished blank pushes the seam, out of 100.
const weights = { name: 25, email: 45, message: 30 };
// A sliver of the new design shows from the start, as an invitation.
const START = 0.9;
const EMPTY = { name: '', email: '', message: '' };
const SLOW_MS = 6000;

const wait = (seconds) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

export default function Connect() {
  const reduceMotion = useReducedMotion();
  const section = useRef(null);
  const [values, setValues] = useState(EMPTY);
  // phase: writing, sending or sent
  const [phase, setPhase] = useState('writing');
  const [isSlow, setIsSlow] = useState(false);
  const [error, setError] = useState(null);
  const sending = phase === 'sending';

  const done = {
    name: values.name.trim().length > 1,
    email: isEmail(values.email),
    message: values.message.trim().length > 1,
  };
  const percent = Object.keys(weights).reduce(
    (sum, name) => sum + (done[name] ? weights[name] : 0),
    0,
  );

  const position = useMotionValue(START);
  const windowX = useTransform(position, (value) => `${value * 100}%`);
  const contentX = useTransform(position, (value) => `${value * -100}%`);
  // Sending finishes the migration, whatever was left blank.
  const target = phase === 'writing' ? START * (1 - percent / 100) : 0;

  useEffect(() => {
    if (reduceMotion) {
      position.set(target);
      return undefined;
    }
    const controls = animate(position, target, { duration: duration.travel, ease: ease.inOut });
    return () => controls.stop();
  }, [target, position, reduceMotion]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        wakeServer();
        observer.disconnect();
      },
      { rootMargin: '100%' },
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!sending) return undefined;
    const timer = setTimeout(() => setIsSlow(true), SLOW_MS);
    return () => {
      clearTimeout(timer);
      setIsSlow(false);
    };
  }, [sending]);

  const showError = ({ message, field }) => {
    setError({ message, field });
    const input = field && section.current.querySelector(`#connect-${field}`);
    if (!input) return;
    input.focus();
    if (!reduceMotion) {
      animate(input.parentElement, { x: [0, -10, 8, -5, 0] }, { duration: duration.base });
    }
  };

  const onChange = (name, value) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setError(null);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (sending) return;
    if (!done.email) {
      showError({
        field: 'email',
        message: 'Add an email like name@example.com so I can reply.',
      });
      return;
    }

    const website = new FormData(event.currentTarget).get('website');
    setError(null);
    setPhase('sending');
    try {
      // Give the seam time to cross, so the ending doesn't cut it short.
      await Promise.all([
        sendLetter({ ...values, website }),
        wait(reduceMotion ? 0 : duration.travel),
      ]);
      setPhase('sent');
    } catch (caught) {
      setPhase('writing');
      showError(
        caught instanceof ApiError
          ? caught
          : { message: 'Something went wrong. Please try again.' },
      );
    }
  };

  const onReset = () => {
    setValues((previous) => ({ ...previous, message: '' }));
    setPhase('writing');
  };

  const sendingText = isSlow
    ? 'Waking the server up. This can take a minute.'
    : 'Sending your letter';
  const statusText = sending ? sendingText : (error?.message ?? `${percent}% migrated`);
  const shared = { values, done };

  return (
    <section ref={section} id="connect" aria-labelledby="connect-title">
      {phase === 'sent' ? (
        <SentLetter name={values.name.trim()} email={values.email.trim()} onReset={onReset} />
      ) : (
        <form noValidate onSubmit={onSubmit} className="letter-stage" aria-busy={sending}>
          <Letter era="legacy" {...shared} />
          <m.div aria-hidden="true" className="letter-window" style={{ x: windowX }}>
            <m.div className="letter-window-content" style={{ x: contentX }}>
              <Letter era="modern" {...shared} />
            </m.div>
          </m.div>
          <m.div aria-hidden="true" className="letter-seam" style={{ x: windowX }} />

          <Letter
            era="live"
            readOnly={sending}
            invalidField={error?.field}
            onChange={onChange}
            {...shared}
          >
            {/* Honeypot: hidden from people, tempting to bots. */}
            <div className="letter-trap" aria-hidden="true">
              <label>
                Website
                <input type="text" name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <button
              type="submit"
              className="letter-send"
              data-done={done.email}
              data-sending={sending}
              aria-disabled={sending}
            >
              {sending ? 'Sending' : 'Send'}
            </button>
            <p id="connect-status" role="status" className="letter-status" data-error={!!error}>
              {statusText}
            </p>
          </Letter>
        </form>
      )}
      <ContactLinks />
    </section>
  );
}
