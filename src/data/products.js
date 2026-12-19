const img = (id) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=720&q=70`;

export const CATEGORIES = ['All', 'Apparel', 'Home', 'Accessories', 'Beauty'];

/**
 * variantType: 'Size' | 'Colour'
 * Prices are whole rupees. discount % is derived from price/mrp (see utils/cart.js).
 */
export const PRODUCTS = [
  {
    id: 'p1', brand: 'Kaveri Loom', name: 'Handwoven Cotton Kurta', category: 'Apparel',
    price: 1499, mrp: 2499, variantType: 'Size', variants: ['S', 'M', 'L', 'XL'],
    image: img('photo-1583391733956-3750e0ff4e8b'),
  },
  {
    id: 'p2', brand: 'Indigo Atelier', name: 'Block-Print Linen Shirt', category: 'Apparel',
    price: 1799, mrp: 2999, variantType: 'Size', variants: ['S', 'M', 'L', 'XL'],
    image: img('photo-1596755094514-f87e34085b2c'),
  },
  {
    id: 'p3', brand: 'Kaveri Loom', name: 'Chanderi Silk Dupatta', category: 'Apparel',
    price: 899, mrp: 1499, variantType: 'Colour', variants: ['Rust', 'Sage', 'Ink'],
    image: img('photo-1610030469983-98e550d6193c'),
  },
  {
    id: 'p4', brand: 'Terra & Co', name: 'Hand-Thrown Ceramic Mug Set', category: 'Home',
    price: 749, mrp: 1199, variantType: 'Colour', variants: ['Clay', 'Bone', 'Slate'],
    image: img('photo-1514228742587-6b1558fcca3d'),
  },
  {
    id: 'p5', brand: 'Terra & Co', name: 'Jute Woven Storage Basket', category: 'Home',
    price: 599, mrp: 999, variantType: 'Size', variants: ['Small', 'Medium', 'Large'],
    image: img('photo-1595428774223-ef52624120d2'),
  },
  {
    id: 'p6', brand: 'Dhara Home', name: 'Soy Wax Sandalwood Candle', category: 'Home',
    price: 499, mrp: 799, variantType: 'Size', variants: ['150g', '300g'],
    image: img('photo-1603006905003-be475563bc59'),
  },
  {
    id: 'p7', brand: 'Dhara Home', name: 'Cotton Dohar Throw', category: 'Home',
    price: 1299, mrp: 2199, variantType: 'Colour', variants: ['Ivory', 'Mustard', 'Indigo'],
    image: img('photo-1584100936595-c0654b55a2e2'),
  },
  {
    id: 'p8', brand: 'Marwar Leather', name: 'Vegetable-Tanned Leather Wallet', category: 'Accessories',
    price: 1199, mrp: 1699, variantType: 'Colour', variants: ['Tan', 'Walnut', 'Black'],
    image: img('photo-1627123424574-724758594e93'),
  },
  {
    id: 'p9', brand: 'Marwar Leather', name: 'Everyday Canvas Tote', category: 'Accessories',
    price: 1599, mrp: 2599, variantType: 'Colour', variants: ['Natural', 'Olive', 'Charcoal'],
    image: img('photo-1590874103328-eac38a683ce7'),
  },
  {
    id: 'p10', brand: 'Aarav Silver', name: 'Oxidised Silver Jhumkas', category: 'Accessories',
    price: 1099, mrp: 1999, variantType: 'Size', variants: ['Petite', 'Classic'],
    image: img('photo-1535632066927-ab7c9ab60908'),
  },
  {
    id: 'p11', brand: 'Veda Botanics', name: 'Kumkumadi Glow Face Oil', category: 'Beauty',
    price: 849, mrp: 1250, variantType: 'Size', variants: ['15ml', '30ml'],
    image: img('photo-1608248543803-ba4f8c70ae0b'),
  },
  {
    id: 'p12', brand: 'Veda Botanics', name: 'Cold-Pressed Neem Soap Trio', category: 'Beauty',
    price: 349, mrp: 450, variantType: 'Size', variants: ['Trio', 'Family Six'],
    image: img('photo-1600857544200-b2f666a9a2ec'),
  },
  {
    id: 'p13', brand: 'Indigo Atelier', name: 'Hand-Dyed Shibori Scarf', category: 'Accessories',
    price: 699, mrp: 1399, variantType: 'Colour', variants: ['Indigo', 'Madder'],
    image: img('photo-1601924994987-69e26d50dc26'),
  },
  {
    id: 'p14', brand: 'Terra & Co', name: 'Brass Diya Gift Pair', category: 'Home',
    price: 1999, mrp: 2499, variantType: 'Size', variants: ['Standard', 'Large'],
    image: img('photo-1605367439497-c4ce27eb9fb1'),
  },
];

export const getProduct = (id) => PRODUCTS.find((p) => p.id === id);
