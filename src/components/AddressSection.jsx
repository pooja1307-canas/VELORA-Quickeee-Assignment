import { useState } from 'react';
import { MapPin, Pencil } from 'lucide-react';
import { STATES } from '../data/payment.js';
import { validateAddress } from '../utils/validation.js';
import Field from './Field.jsx';

export default function AddressSection({ address, onSave, editing, setEditing }) {
  const [draft, setDraft] = useState(address);
  const [errors, setErrors] = useState({});

  const startEdit = () => { setDraft(address); setErrors({}); setEditing(true); };
  const set = (k) => (e) => {
    const v = k === 'phone' || k === 'pin' ? e.target.value.replace(/\D/g, '') : e.target.value;
    setDraft((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = validateAddress(draft);
    setErrors(errs);
    if (Object.keys(errs).length === 0) {
      onSave({ ...draft, name: draft.name.trim(), address: draft.address.trim(), city: draft.city.trim() });
      setEditing(false);
    }
  };

  // The saved address could itself be invalid (e.g. edited storage); force the form in that case.
  const savedInvalid = Object.keys(validateAddress(address)).length > 0;

  if (!editing && !savedInvalid) {
    return (
      <section className="panel" aria-labelledby="addr-title">
        <div className="panel__head">
          <h2 id="addr-title" className="panel__title"><MapPin size={20} aria-hidden="true" /> Delivery address</h2>
          <button type="button" className="link-btn" onClick={startEdit}><Pencil size={14} /> Edit</button>
        </div>
        <address className="address">
          <strong>{address.name}</strong>
          <span>{address.address}</span>
          <span>{address.city}, {address.state} – {address.pin}</span>
          <span>Mobile: +91 {address.phone}</span>
        </address>
      </section>
    );
  }

  return (
    <section className="panel" aria-labelledby="addr-title">
      <h2 id="addr-title" className="panel__title"><MapPin size={20} aria-hidden="true" /> {savedInvalid ? 'Add delivery address' : 'Edit delivery address'}</h2>
      <form onSubmit={submit} noValidate className="form-grid">
        <Field id="a-name" label="Full name" error={errors.name} className="span-2">
          <input id="a-name" value={draft.name} onChange={set('name')} autoComplete="name" />
        </Field>
        <Field id="a-phone" label="Mobile number" error={errors.phone}>
          <input id="a-phone" inputMode="numeric" maxLength={10} value={draft.phone} onChange={set('phone')} autoComplete="tel-national" />
        </Field>
        <Field id="a-pin" label="PIN code" error={errors.pin}>
          <input id="a-pin" inputMode="numeric" maxLength={6} value={draft.pin} onChange={set('pin')} autoComplete="postal-code" />
        </Field>
        <Field id="a-address" label="Address (house, street, area)" error={errors.address} className="span-2">
          <input id="a-address" value={draft.address} onChange={set('address')} autoComplete="street-address" />
        </Field>
        <Field id="a-city" label="City" error={errors.city}>
          <input id="a-city" value={draft.city} onChange={set('city')} autoComplete="address-level2" />
        </Field>
        <Field id="a-state" label="State" error={errors.state}>
          <select id="a-state" value={draft.state} onChange={set('state')} autoComplete="address-level1">
            <option value="">Select state</option>
            {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </Field>
        <div className="span-2 form-actions">
          <button type="submit" className="btn btn--primary">Save address</button>
          {!savedInvalid && <button type="button" className="btn btn--ghost" onClick={() => setEditing(false)}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}
