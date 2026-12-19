/* ---------- Address ---------- */
export const validateAddress = (a) => {
  const e = {};
  if (!a.name?.trim() || a.name.trim().length < 2) e.name = 'Enter the recipient’s full name.';
  if (!/^[6-9]\d{9}$/.test((a.phone || '').trim())) e.phone = 'Enter a valid 10-digit mobile number.';
  if (!a.address?.trim() || a.address.trim().length < 6) e.address = 'Enter your full street address.';
  if (!a.city?.trim()) e.city = 'City is required.';
  if (!a.state?.trim()) e.state = 'Select a state.';
  if (!/^[1-9]\d{5}$/.test((a.pin || '').trim())) e.pin = 'Enter a valid 6-digit PIN code.';
  return e;
};

/* ---------- UPI ---------- */
export const validateUpiId = (v) =>
  /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z][a-zA-Z0-9]{1,63}$/.test((v || '').trim())
    ? null
    : 'Enter a valid UPI ID, e.g. name@okhdfcbank';

/* ---------- Card ---------- */
export const digitsOnly = (s) => (s || '').replace(/\D/g, '');

export const detectCardBrand = (number) => {
  const n = digitsOnly(number);
  if (!n) return null;
  if (/^(60|65|81|82|508|353|356)/.test(n)) return 'RuPay';
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d\d|27[01]\d|2720)/.test(n)) return 'Mastercard';
  return null;
};

export const formatCardNumber = (v) =>
  digitsOnly(v).slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

export const formatExpiry = (v) => {
  const d = digitsOnly(v).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

/** Luhn checksum */
export const luhnValid = (number) => {
  const d = digitsOnly(number);
  let sum = 0;
  let dbl = false;
  for (let i = d.length - 1; i >= 0; i -= 1) {
    let x = Number(d[i]);
    if (dbl) { x *= 2; if (x > 9) x -= 9; }
    sum += x;
    dbl = !dbl;
  }
  return d.length > 0 && sum % 10 === 0;
};

export const validateCard = (c, now = new Date()) => {
  const e = {};
  const num = digitsOnly(c.number);
  if (num.length !== 16) e.number = 'Card number must be 16 digits.';
  else if (!luhnValid(num)) e.number = 'This card number looks invalid.';

  const m = /^(\d{2})\/(\d{2})$/.exec(c.expiry || '');
  if (!m) e.expiry = 'Use MM/YY.';
  else {
    const month = Number(m[1]);
    const year = 2000 + Number(m[2]);
    if (month < 1 || month > 12) e.expiry = 'Month must be 01–12.';
    else if (year < now.getFullYear() || (year === now.getFullYear() && month < now.getMonth() + 1)) {
      e.expiry = 'This card has expired.';
    }
  }

  if (!/^\d{3}$/.test(c.cvv || '')) e.cvv = 'CVV must be 3 digits.';
  if (!/^[A-Za-z][A-Za-z .'-]{1,}$/.test((c.holder || '').trim())) e.holder = 'Enter the name on the card.';
  return e;
};
