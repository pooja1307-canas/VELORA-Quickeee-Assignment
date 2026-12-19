import { cloneElement } from 'react';

/** Label + control + inline error, wired together for screen readers. */
export default function Field({ id, label, error, hint, adornment, className = '', children }) {
  const control = cloneElement(children, {
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? `${id}-err` : hint ? `${id}-hint` : undefined,
  });
  return (
    <div className={`field ${error ? 'has-error' : ''} ${className}`}>
      <label htmlFor={id}>{label}</label>
      {adornment ? (
        <div className="input-with-badge">{control}{adornment}</div>
      ) : control}
      {hint && !error && <p id={`${id}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}
