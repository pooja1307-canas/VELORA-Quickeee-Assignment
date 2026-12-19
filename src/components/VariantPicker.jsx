export default function VariantPicker({ label, options, value, onChange, name }) {
  return (
    <fieldset className="variants">
      <legend className="variants__legend">{label}</legend>
      <div className="variants__list">
        {options.map((o) => (
          <label key={o} className={`chip ${value === o ? 'is-selected' : ''}`}>
            <input
              type="radio"
              name={name}
              value={o}
              checked={value === o}
              onChange={() => onChange(o)}
            />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
