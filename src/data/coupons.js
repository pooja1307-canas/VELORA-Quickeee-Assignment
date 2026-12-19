/**
 * type: 'flat' | 'percent'
 * value: rupees (flat) or percentage (percent)
 * maxDiscount: cap in rupees (percent coupons only)
 * expiry: ISO date, valid through the end of that day (local time)
 */
export const COUPONS = [
  {
    code: 'WELCOME150', title: 'Welcome Offer', type: 'flat', value: 150,
    minOrder: 799, expiry: '2027-12-31',
    description: 'Flat ₹150 off on your bag when you spend ₹799 or more.',
  },
  {
    code: 'VELORA10', title: 'Everyday 10% Off', type: 'percent', value: 10, maxDiscount: 250,
    minOrder: 999, expiry: '2027-12-31',
    description: '10% off, up to ₹250, on orders of ₹999 and above.',
  },
  {
    code: 'FESTIVE20', title: 'Festive Edit', type: 'percent', value: 20, maxDiscount: 600,
    minOrder: 2999, expiry: '2027-06-30',
    description: '20% off, up to ₹600, on orders of ₹2,999 and above.',
  },
  {
    code: 'HOME300', title: 'Home Refresh', type: 'flat', value: 300,
    minOrder: 1999, expiry: '2027-03-31',
    description: 'Flat ₹300 off when your bag value reaches ₹1,999.',
  },
  {
    code: 'FREESHIP75', title: 'Small Treat', type: 'flat', value: 75,
    minOrder: 499, expiry: '2027-12-31',
    description: 'Flat ₹75 off on orders of ₹499 and above.',
  },
  {
    code: 'DIWALI25', title: 'Diwali Special (Ended)', type: 'percent', value: 25, maxDiscount: 800,
    minOrder: 1999, expiry: '2026-11-15',
    description: '25% off, up to ₹800, for the Diwali season.',
  },
];
