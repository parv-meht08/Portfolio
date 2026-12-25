import Word from '../ui/Word.jsx';

function Text({ children, era }) {
  return children.split(' ').map((word, index) => (
    <span key={index}>
      <Word era={era}>{word}</Word>{' '}
    </span>
  ));
}

/** A blank in the letter, as wide as what is typed in either typeface. */
function Slot({ name, label, value, placeholder, done, live, multiline, ...props }) {
  const Input = multiline ? 'textarea' : 'input';
  const text = `${value || placeholder}${multiline ? '\n' : ''}`;
  return (
    <span className={`slot ${multiline ? 'slot-multiline' : ''}`} data-done={done}>
      <span aria-hidden="true" className="slot-ghost font-legacy">
        {text}
      </span>
      <span aria-hidden="true" className="slot-ghost font-display font-bold">
        {text}
      </span>
      {live && (
        <Input
          id={`connect-${name}`}
          name={name}
          value={value}
          placeholder={placeholder}
          aria-label={label}
          rows={multiline ? 1 : undefined}
          // Lets the ghost text decide the width.
          size={multiline ? undefined : 1}
          {...props}
        />
      )}
    </span>
  );
}

/**
 * The letter is drawn three times on the same grid: the old look, the new
 * look, and an invisible "live" copy on top that holds the real fields.
 */
export default function Letter({ era, values, done, invalidField, readOnly, onChange, children }) {
  const live = era === 'live';
  const wordEra = live ? 'modern' : era;
  const Heading = live ? 'h2' : 'p';
  const slot = (name) => ({
    name,
    live,
    value: values[name],
    done: done[name],
    readOnly: live ? readOnly : undefined,
    'aria-invalid': (live && invalidField === name) || undefined,
    'aria-describedby': live && invalidField === name ? 'connect-status' : undefined,
    onChange: live ? (event) => onChange(name, event.target.value) : undefined,
  });

  return (
    <div className={`letter letter-${era}`} aria-hidden={live ? undefined : true}>
      <Heading id={live ? 'connect-title' : undefined} className="letter-title letter-ink">
        <Text era={wordEra}>Connect with me</Text>
      </Heading>

      <div className="letter-body">
        <p>
          <span className="letter-ink" aria-hidden="true">
            <Text era={wordEra}>Hi Parv, I'm</Text>
          </span>
          <Slot
            {...slot('name')}
            label="Your name (optional)"
            placeholder="your name"
            autoComplete="name"
            maxLength={80}
          />
        </p>
        <p>
          <span className="letter-ink" aria-hidden="true">
            <Text era={wordEra}>Write back to me at</Text>
          </span>
          <Slot
            {...slot('email')}
            label="Your email"
            placeholder="your email*"
            type="email"
            autoComplete="email"
            maxLength={254}
            required
          />
        </p>
        <p>
          <span className="letter-ink" aria-hidden="true">
            <Text era={wordEra}>I wanted to say</Text>
          </span>
          <Slot
            {...slot('message')}
            label="Your message (optional)"
            placeholder="anything you like"
            maxLength={2000}
            multiline
          />
        </p>
      </div>
      <div className="letter-end">{children}</div>
    </div>
  );
}
