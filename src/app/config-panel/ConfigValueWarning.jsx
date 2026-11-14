import React from 'react';
import styles from './Config.module.css';

// The warning slot beside a value: a small warning triangle (not a cross,
// which would read as "remove") whose tooltip is the warning. The slot keeps its size whether a warning is shown or not
// (visibility, not display), so a warning that comes and goes while the
// user types never moves the value or changes the row height.
const ConfigValueWarning = ({ warningText }) => {
  const isShown = Boolean(warningText);
  return (
    <span
      className={styles.configValueWarning}
      data-shown={isShown ? '' : undefined}
      title={isShown ? warningText : undefined}
      role={isShown ? 'img' : undefined}
      aria-label={isShown ? warningText : undefined}
      aria-hidden={isShown ? undefined : 'true'}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d="M8 2 L14.5 13.5 H1.5 Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="8" y1="6.5" x2="8" y2="9.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="8" cy="11.6" r="0.85" fill="currentColor" />
      </svg>
    </span>
  );
};

export default ConfigValueWarning;
