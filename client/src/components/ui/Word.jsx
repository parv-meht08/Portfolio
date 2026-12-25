import './word.css';

/**
 * A word that takes up the same space in both typefaces, so switching era
 * never shifts the layout and the seam cuts cleanly through it.
 */
export default function Word({ era, children }) {
  return (
    <span className="word" data-era={era} data-word={children}>
      <span>{children}</span>
    </span>
  );
}
