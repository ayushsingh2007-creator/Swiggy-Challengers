import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// INLINE LUCIDE-STYLE SVG ICONS (Zero external dependency risk)
// ============================================================================
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const paths = {
    leaf: <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />,
    shoppingBag: <><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" /></>,
    rotateCcw: <><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /></>,
    plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
    sparkles: <><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z" /></>,
    package: <><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /><path d="m3.3 7 8.7 5 8.7-5" /><path d="M12 22V12" /></>,
    shieldCheck: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" /><path d="m9 12 2 2 4-4" /></>,
    receipt: <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" /><path d="M16 8h-6" /><path d="M16 12h-6" /><path d="M10 16h6" /></>,
    tag: <><path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" /><path d="M7 7h.01" /></>,
    bot: <><path d="M12 8V4H8" /><rect width="16" height="12" x="4" y="8" rx="2" /><path d="M2 14h2" /><path d="M20 14h2" /><path d="M15 13v2" /><path d="M9 13v2" /></>,
    barChart: <><line x1="12" x2="12" y1="20" y2="10" /><line x1="18" x2="18" y1="20" y2="4" /><line x1="6" x2="6" y1="20" y2="16" /></>,
    send: <><path d="m22 2-7 20-4-9-9-4Z" /><path d="M22 2 11 13" /></>,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    checkCircle: <><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>,
    alertTriangle: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></>
  };
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {paths[name] || null}
    </svg>
  );
};

const STORAGE_KEY = 'mealmate_v2_state';

const hoursFromNowISO = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();

const ORDER_STATUSES = [
  'Order Placed',
  'Payment Confirmed / Cash on Delivery',
  'Restaurant Accepted',
  'Preparing',
  'Ready for Pickup / Out for Delivery',
  'Delivered',
  'Cancelled'
];

const createInitialInventory = () => [
  // South Indian
  { id: 'item-idli', name: 'Idli', category: 'South Indian', isVeg: true, prepared: 50, sold: 30, rescued: 0, regularPrice: 25, prepTime: '17:00', safeDeadline: hoursFromNowISO(2.5), status: 'Safe', weightKgPerUnit: 0.07 },
  { id: 'item-vada', name: 'Medu Vada', category: 'South Indian', isVeg: true, prepared: 50, sold: 30, rescued: 0, regularPrice: 30, prepTime: '17:00', safeDeadline: hoursFromNowISO(2.5), status: 'Safe', weightKgPerUnit: 0.08 },
  { id: 'item-sambar', name: 'Sambar Bowl', category: 'Accompaniment', isVeg: true, prepared: 40, sold: 20, rescued: 0, regularPrice: 20, prepTime: '17:00', safeDeadline: hoursFromNowISO(2.5), status: 'Safe', weightKgPerUnit: 0.18 },
  { id: 'item-chutney', name: 'Coconut Chutney', category: 'Accompaniment', isVeg: true, prepared: 40, sold: 20, rescued: 0, regularPrice: 15, prepTime: '17:00', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.06 },
  { id: 'item-dosa', name: 'Masala Dosa', category: 'South Indian', isVeg: true, prepared: 30, sold: 18, rescued: 0, regularPrice: 90, prepTime: '17:30', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.22 },
  { id: 'item-uttapam', name: 'Uttapam', category: 'South Indian', isVeg: true, prepared: 25, sold: 14, rescued: 0, regularPrice: 85, prepTime: '17:45', safeDeadline: hoursFromNowISO(2.0), status: 'At Risk', weightKgPerUnit: 0.20 },
  // Indian
  { id: 'item-pbm', name: 'Paneer Butter Masala', category: 'Indian', isVeg: true, prepared: 25, sold: 15, rescued: 0, regularPrice: 160, prepTime: '18:00', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.28 },
  { id: 'item-dal-makhani', name: 'Dal Makhani', category: 'Indian', isVeg: true, prepared: 28, sold: 18, rescued: 0, regularPrice: 140, prepTime: '18:00', safeDeadline: hoursFromNowISO(2.2), status: 'Safe', weightKgPerUnit: 0.30 },
  { id: 'item-rajma', name: 'Rajma Chawal', category: 'Indian', isVeg: true, prepared: 30, sold: 20, rescued: 0, regularPrice: 120, prepTime: '18:15', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.35 },
  { id: 'item-chole', name: 'Chole Bhature', category: 'Indian', isVeg: true, prepared: 26, sold: 16, rescued: 0, regularPrice: 110, prepTime: '18:00', safeDeadline: hoursFromNowISO(1.8), status: 'At Risk', weightKgPerUnit: 0.32 },
  { id: 'item-aloo-gobi', name: 'Aloo Gobi', category: 'Indian', isVeg: true, prepared: 24, sold: 14, rescued: 0, regularPrice: 100, prepTime: '18:00', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.24 },
  { id: 'item-mix-veg', name: 'Mix Veg', category: 'Indian', isVeg: true, prepared: 24, sold: 15, rescued: 0, regularPrice: 110, prepTime: '18:00', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.25 },
  { id: 'item-biryani', name: 'Biryani', category: 'Indian', isVeg: true, prepared: 30, sold: 18, rescued: 0, regularPrice: 180, prepTime: '18:30', safeDeadline: hoursFromNowISO(1.5), status: 'At Risk', weightKgPerUnit: 0.38 },
  // Indo-Chinese
  { id: 'item-chilli-paneer', name: 'Paneer Chilli', category: 'Indo-Chinese', isVeg: true, prepared: 25, sold: 16, rescued: 0, regularPrice: 150, prepTime: '18:45', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.25 },
  { id: 'item-fried-rice', name: 'Veg Fried Rice', category: 'Indo-Chinese', isVeg: true, prepared: 32, sold: 20, rescued: 0, regularPrice: 130, prepTime: '18:30', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.32 },
  { id: 'item-noodles', name: 'Veg Hakka Noodles', category: 'Indo-Chinese', isVeg: true, prepared: 35, sold: 22, rescued: 0, regularPrice: 120, prepTime: '18:30', safeDeadline: hoursFromNowISO(2.0), status: 'Safe', weightKgPerUnit: 0.30 },
  { id: 'item-manchurian', name: 'Veg Manchurian', category: 'Indo-Chinese', isVeg: true, prepared: 40, sold: 26, rescued: 0, regularPrice: 130, prepTime: '18:30', safeDeadline: hoursFromNowISO(1.8), status: 'At Risk', weightKgPerUnit: 0.25 },
  { id: 'item-chilli-potato', name: 'Chilli Potato', category: 'Indo-Chinese', isVeg: true, prepared: 28, sold: 16, rescued: 0, regularPrice: 110, prepTime: '18:15', safeDeadline: hoursFromNowISO(1.6), status: 'At Risk', weightKgPerUnit: 0.22 }
];

const COMBO_BLUEPRINTS = [
  {
    id: 'bp-south-classic',
    title: 'Idli Vada Combo',
    subtitle: '2 Idli + 2 Medu Vada (Round Crispy Doughnut-Shaped) + Sambar + Coconut Chutney',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-emerald-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [
      { itemId: 'item-idli', qty: 2 },
      { itemId: 'item-vada', qty: 2 },
      { itemId: 'item-sambar', qty: 1 },
      { itemId: 'item-chutney', qty: 1 }
    ],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-idli-saver',
    title: 'Idli',
    subtitle: '4 Soft Steamed Idlis + Hot Sambar & Coconut Chutney',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-amber-950 via-zinc-900 to-emerald-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-idli', qty: 4 }, { itemId: 'item-sambar', qty: 1 }],
    defaultDiscountPct: 40
  },
  {
    id: 'bp-vada-snack',
    title: 'Medu Vada',
    subtitle: '2 Medu Vada (Authentic Round South Indian) + Coconut Chutney',
    image: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-orange-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-vada', qty: 2 }, { itemId: 'item-chutney', qty: 1 }],
    defaultDiscountPct: 42
  },
  {
    id: 'bp-masala-dosa',
    title: 'Masala Dosa',
    subtitle: 'Crispy Golden Masala Dosa filled with spiced potato masala, Sambar & Chutney',
    image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-amber-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-dosa', qty: 1 }, { itemId: 'item-sambar', qty: 1 }],
    defaultDiscountPct: 40
  },
  {
    id: 'bp-uttapam',
    title: 'Uttapam',
    subtitle: 'Thick savory South Indian pancake topped with onion, tomato & coriander',
    image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-emerald-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-uttapam', qty: 1 }],
    defaultDiscountPct: 42
  },
  {
    id: 'bp-pbm',
    title: 'Paneer Butter Masala',
    subtitle: 'Rich, creamy tomato-cashew Paneer Butter Masala gravy',
    image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-red-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-pbm', qty: 1 }],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-dal-makhani',
    title: 'Dal Makhani',
    subtitle: 'Slow-cooked black lentils simmered in butter and cream',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-amber-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-dal-makhani', qty: 1 }],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-rajma',
    title: 'Rajma Chawal',
    subtitle: 'Homestyle Punjabi kidney bean curry served with steamed basmati rice',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-red-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-rajma', qty: 1 }],
    defaultDiscountPct: 40
  },
  {
    id: 'bp-chole',
    title: 'Chole Bhature',
    subtitle: 'Spicy Punjabi chole served with fluffy fried bhature',
    image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-amber-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-chole', qty: 1 }],
    defaultDiscountPct: 44
  },
  {
    id: 'bp-aloo-gobi',
    title: 'Aloo Gobi',
    subtitle: 'Classic dry curry of potatoes and cauliflower tossed in Indian spices',
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-yellow-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-aloo-gobi', qty: 1 }],
    defaultDiscountPct: 40
  },
  {
    id: 'bp-mix-veg',
    title: 'Mix Veg',
    subtitle: 'Seasonal vegetables cooked in a flavorful onion-tomato masala',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-emerald-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-mix-veg', qty: 1 }],
    defaultDiscountPct: 42
  },
  {
    id: 'bp-biryani',
    title: 'Biryani',
    subtitle: 'Aromatic Dum Biryani layered with fragrant basmati rice and spices',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-orange-950 via-zinc-900 to-yellow-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-biryani', qty: 1 }],
    defaultDiscountPct: 50
  },
  {
    id: 'bp-paneer-chilli',
    title: 'Paneer Chilli',
    subtitle: 'Paneer cubes tossed with capsicum, onion and spicy sauce',
    image: 'https://images.unsplash.com/photo-1617093727343-374698b1b08d?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-orange-950 via-zinc-900 to-red-950',
    restaurantName: 'Last Night Discount Wok Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-chilli-paneer', qty: 1 }],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-veg-fried-rice',
    title: 'Veg Fried Rice',
    subtitle: 'Fried rice with vegetables and Chinese seasonings',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-amber-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Wok Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-fried-rice', qty: 1 }],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-noodles',
    title: 'Veg Hakka Noodles',
    subtitle: 'Stir-fried noodles with cabbage, carrots, capsicum and sauces',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-red-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Wok Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-noodles', qty: 1 }],
    defaultDiscountPct: 45
  },
  {
    id: 'bp-manchurian',
    title: 'Veg Manchurian',
    subtitle: 'Vegetable balls tossed in Indo-Chinese Manchurian gravy',
    image: 'https://images.unsplash.com/photo-1626776876729-bab4369a5a5a?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-red-950 via-zinc-900 to-orange-950',
    restaurantName: 'Last Night Discount Wok Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-manchurian', qty: 1 }],
    defaultDiscountPct: 46
  },
  {
    id: 'bp-chilli-potato',
    title: 'Chilli Potato',
    subtitle: 'Crispy potato pieces tossed in spicy chilli sauce',
    image: 'https://images.unsplash.com/photo-1606502973842-f64bc2785fe5?auto=format&fit=crop&w=900&q=80',
    gradient: 'from-orange-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Wok Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-chilli-potato', qty: 1 }],
    defaultDiscountPct: 46
  }
];

const formatCountdown = (isoString) => {
  const diff = new Date(isoString).getTime() - Date.now();
  if (diff <= 0) return 'Expired';
  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  return hrs > 0 ? `${hrs}h ${remMins}m left` : `${remMins}m left`;
};

const getRemaining = (item) => Math.max(0, (item.prepared || 0) - (item.sold || 0) - (item.rescued || 0));

const buildCombosFromInventory = (inventory, minMarginPct = 20, maxDiscountPct = 60) => {
  const itemMap = Object.fromEntries(inventory.map((i) => [i.id, i]));
  const results = [];

  COMBO_BLUEPRINTS.forEach((bp) => {
    let maxQty = Infinity;
    let originalPrice = 0;
    let earliestDeadline = null;
    let valid = true;

    for (const ing of bp.ingredients) {
      const item = itemMap[ing.itemId];
      if (!item || item.status === 'Expired') {
        valid = false;
        break;
      }
      const rem = getRemaining(item);
      if (rem < ing.qty) {
        valid = false;
        break;
      }
      const possible = Math.floor(rem / ing.qty);
      maxQty = Math.min(maxQty, possible);
      originalPrice += item.regularPrice * ing.qty;
      if (!earliestDeadline || new Date(item.safeDeadline) < new Date(earliestDeadline)) {
        earliestDeadline = item.safeDeadline;
      }
    }

    if (!valid || !Number.isFinite(maxQty) || maxQty <= 0) return;

    const rawDiscount = Math.min(maxDiscountPct, Math.max(20, bp.defaultDiscountPct));
    const maxAllowedDiscountByMargin = Math.max(10, 100 - minMarginPct);
    const effectiveDiscount = Math.min(rawDiscount, maxAllowedDiscountByMargin);
    const discountedPrice = Math.max(19, Math.round(originalPrice * (1 - effectiveDiscount / 100)));

    const firstItem = itemMap[bp.ingredients[0].itemId];
    results.push({
      id: `combo-${bp.id}`,
      blueprintId: bp.id,
      title: bp.title,
      subtitle: bp.subtitle,
      category: firstItem?.category || 'Indian',
      isVeg: bp.isVeg !== false,
      image: bp.image,
      gradient: bp.gradient,
      restaurantName: bp.restaurantName,
      ingredients: bp.ingredients,
      originalPrice,
      discountedPrice,
      discountPct: Math.round(((originalPrice - discountedPrice) / originalPrice) * 100),
      maxQty,
      publishedQty: maxQty,
      deadline: earliestDeadline || hoursFromNowISO(2),
      status: 'Published'
    });
  });

  return results;
};

const loadInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.inventory) && parsed.inventory.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    // Fallback to seed data
  }
  const inventory = createInitialInventory();
  return {
    inventory,
    combos: buildCombosFromInventory(inventory, 20, 60),
    orders: [],
    payments: [],
    users: [
      { id: 'u-admin', name: 'Kitchen Admin', email: 'admin@lastnightdiscount.in', mobile: '9999999999', password: 'admin', role: 'admin' }
    ],
    addresses: [
      { id: 'addr-1', label: 'Home', line: 'Sector 62, Noida, Delhi NCR - 201309' },
      { id: 'addr-2', label: 'Office', line: 'Cyber Hub, DLF Phase 2, Gurugram' }
    ],
    subscription: { plan: 'Free', active: false, nextRenewal: '—' },
    minMarginPct: 20,
    maxDiscountPct: 60
  };
};

// ============================================================================
// MAIN APPLICATION
// ============================================================================
export default function App() {
  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [userTab, setUserTab] = useState('explore'); // 'explore' | 'orders' | 'payments' | 'addresses' | 'profile'
  const [adminTab, setAdminTab] = useState('inventory'); // 'inventory' | 'approvals' | 'orders' | 'payments' | 'ai' | 'analytics'
  const [state, setState] = useState(loadInitialState);

  // Auth state
  const [currentUser, setCurrentUser] = useState(null);
  const [authModalMode, setAuthModalMode] = useState(null); // 'login' | 'signup' | null
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', mobile: '', password: '', confirmPassword: '', remember: true });

  // User Panel state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('addr-1');
  const [newAddress, setNewAddress] = useState({ label: '', line: '' });
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [selectedComboModal, setSelectedComboModal] = useState(null);
  const [activeTrackingOrder, setActiveTrackingOrder] = useState(null);
  const [toast, setToast] = useState(null);

  // Admin modal state
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'South Indian',
    prepared: 20,
    sold: 0,
    regularPrice: 120,
    prepTime: '18:00',
    status: 'Safe'
  });

  // AI Chat state
  const [chatMessages, setChatMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I'm your Last Night Discount AI Food Waste Assistant. Ask me about today's unsold food, safe rescue combos, or waste analytics."
    }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  // Keep browser chrome aligned with the platform brand.
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = 'Last Night Discount';
    let favicon = document.querySelector("link[rel~='icon']");
    if (!favicon) {
      favicon = document.createElement('link');
      favicon.rel = 'icon';
      document.head.appendChild(favicon);
    }
    favicon.href = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#f97316"/><path d="M32 49C17 41 14 28 19 16c10 1 17 7 18 16 2-8 8-12 16-13 2 13-5 25-21 30Z" fill="#052e16"/><path d="M22 42c7-8 14-13 23-17" fill="none" stroke="#052e16" stroke-width="3" stroke-linecap="round"/></svg>')}`;
  }, []);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, adminTab]);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  };

  const inventoryMap = useMemo(
    () => Object.fromEntries(state.inventory.map((i) => [i.id, i])),
    [state.inventory]
  );

  // Compute live available qty for each combo from atomic ingredient inventory
  const enrichedCombos = useMemo(() => {
    return state.combos.map((c) => {
      let liveMax = Infinity;
      for (const ing of c.ingredients) {
        const item = inventoryMap[ing.itemId];
        if (!item || item.status === 'Expired') {
          liveMax = 0;
          break;
        }
        liveMax = Math.min(liveMax, Math.floor(getRemaining(item) / ing.qty));
      }
      const availableQty = Math.min(c.publishedQty ?? liveMax, Number.isFinite(liveMax) ? liveMax : 0);
      return { ...c, availableQty };
    });
  }, [state.combos, inventoryMap]);

  // User Panel filtered combos (only Approved/Published & in-stock)
  const categories = ['All', 'Indian', 'South Indian', 'Indo-Chinese'];
  const visibleUserCombos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = enrichedCombos.filter((c) => c.status === 'Published' && c.availableQty > 0);
    if (selectedCategory !== 'All') {
      list = list.filter((c) => c.category === selectedCategory);
    }
    if (q) {
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.subtitle.toLowerCase().includes(q) ||
          c.category.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'discount') list.sort((a, b) => b.discountPct - a.discountPct);
    if (sortBy === 'priceLow') list.sort((a, b) => a.discountedPrice - b.discountedPrice);
    if (sortBy === 'endingSoon') list.sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    return list;
  }, [enrichedCombos, selectedCategory, searchQuery, sortBy]);

  // Analytics
  const analytics = useMemo(() => {
    const totalPrepared = state.inventory.reduce((s, i) => s + i.prepared, 0);
    const totalSold = state.inventory.reduce((s, i) => s + i.sold, 0);
    const totalRescued = state.inventory.reduce((s, i) => s + (i.rescued || 0), 0);
    const totalRemaining = state.inventory.reduce((s, i) => s + getRemaining(i), 0);
    const wasteAvoidedKg = state.inventory.reduce((s, i) => s + (i.rescued || 0) * (i.weightKgPerUnit || 0.2), 0);
    const rescuedRevenue = state.orders.reduce((s, o) => s + o.total, 0);
    const customerSavings = state.orders.reduce((s, o) => s + o.savings, 0);
    return { totalPrepared, totalSold, totalRescued, totalRemaining, wasteAvoidedKg, rescuedRevenue, customerSavings };
  }, [state.inventory, state.orders]);

  // Cart helpers
  const cartItemCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartSubtotal = cart.reduce((s, i) => s + i.combo.originalPrice * i.qty, 0);
  const cartDiscounted = cart.reduce((s, i) => s + i.combo.discountedPrice * i.qty, 0);
  const cartRescueSavings = cartSubtotal - cartDiscounted;
  const promoDiscount = promoApplied && cartDiscounted >= 50 ? 10 : 0;
  const platformFee = cart.length > 0 ? 5 : 0;
  const cartGrandTotal = Math.max(0, cartDiscounted - promoDiscount + platformFee);

  const handleAddToCart = (combo) => {
    if (combo.availableQty <= 0) {
      showToast('This combo is currently sold out!', 'error');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((p) => p.combo.id === combo.id);
      if (existing) {
        if (existing.qty >= combo.availableQty) {
          showToast(`Only ${combo.availableQty} left in safe stock!`, 'error');
          return prev;
        }
        return prev.map((p) => (p.combo.id === combo.id ? { ...p, qty: p.qty + 1 } : p));
      }
      return [...prev, { combo, qty: 1 }];
    });
    showToast(`Added "${combo.title}" to cart`);
  };

  const handleUpdateCartQty = (comboId, delta) => {
    setCart((prev) => {
      return prev
        .map((p) => {
          if (p.combo.id !== comboId) return p;
          const nextQty = p.qty + delta;
          if (nextQty > p.combo.availableQty) {
            showToast(`Max ${p.combo.availableQty} available`, 'error');
            return p;
          }
          return { ...p, qty: nextQty };
        })
        .filter((p) => p.qty > 0);
    });
  };

  const handleApplyPromo = () => {
    if (promoCode.trim().toUpperCase() === 'RESCUE10') {
      setPromoApplied(true);
      showToast('RESCUE10 applied! Extra ₹10 off');
    } else {
      showToast('Invalid promo code. Try RESCUE10', 'error');
    }
  };

  // Atomic Order Placement & Inventory Deduction
  const handlePlaceOrder = () => {
    if (cart.length === 0) return;

    const updatedInventory = state.inventory.map((item) => ({ ...item }));
    const invById = Object.fromEntries(updatedInventory.map((i) => [i.id, i]));

    // Validate stock atomically before committing
    for (const line of cart) {
      for (const ing of line.combo.ingredients) {
        const inv = invById[ing.itemId];
        if (!inv || getRemaining(inv) < ing.qty * line.qty) {
          showToast(`Insufficient stock for ${inv?.name || 'item'}. Please adjust cart.`, 'error');
          return;
        }
      }
    }

    // Deduct individual ingredients
    for (const line of cart) {
      for (const ing of line.combo.ingredients) {
        invById[ing.itemId].rescued = (invById[ing.itemId].rescued || 0) + ing.qty * line.qty;
      }
    }

    const addressObj = (state.addresses || []).find((a) => a.id === selectedAddressId) || { label: 'Home', line: 'Noida Sector 62, Delhi NCR' };
    const isCOD = paymentMethod === 'Cash on Delivery';
    const orderId = `MM-${Math.floor(1000 + Math.random() * 9000)}`;
    const paymentId = `PAY-${Math.floor(100000 + Math.random() * 900000)}`;

    const order = {
      id: orderId,
      customerName: currentUser?.name || 'Guest Customer',
      address: `${addressObj.label}: ${addressObj.line}`,
      restaurant: 'Last Night Discount Partner Kitchen',
      items: cart.map((l) => ({ title: l.combo.title, qty: l.qty, price: l.combo.discountedPrice })),
      total: cartGrandTotal,
      savings: cartRescueSavings + promoDiscount,
      paymentMethod,
      paymentStatus: isCOD ? 'Cash on Delivery' : 'Sandbox Paid (Demo)',
      status: isCOD ? 'Order Placed' : 'Payment Confirmed / Cash on Delivery',
      stage: isCOD ? 0 : 1,
      eta: '25–30 mins',
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const paymentRecord = {
      id: paymentId,
      orderId,
      method: paymentMethod,
      amount: cartGrandTotal,
      status: isCOD ? 'Pending (COD)' : 'Success (Sandbox)',
      refundStatus: 'None',
      date: new Date().toLocaleDateString()
    };

    setState((prev) => ({
      ...prev,
      inventory: updatedInventory,
      orders: [order, ...prev.orders],
      payments: [paymentRecord, ...(prev.payments || [])]
    }));

    setCart([]);
    setPromoApplied(false);
    setPromoCode('');
    setCartOpen(false);
    setActiveTrackingOrder(order);
    showToast(`Order ${order.id} placed! Stock updated atomically.`);
  };

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (authModalMode === 'signup') {
      if (!authForm.name.trim() || !authForm.email.trim() || !authForm.password) {
        showToast('Please fill all required fields.', 'error');
        return;
      }
      if (authForm.password !== authForm.confirmPassword) {
        showToast('Passwords do not match.', 'error');
        return;
      }
      const exists = (state.users || []).some((u) => u.email.toLowerCase() === authForm.email.trim().toLowerCase());
      if (exists) {
        showToast('An account with this email already exists.', 'error');
        return;
      }
      const created = {
        id: `u-${Date.now()}`,
        name: authForm.name.trim(),
        email: authForm.email.trim().toLowerCase(),
        mobile: authForm.mobile.trim(),
        password: authForm.password,
        role: 'customer'
      };
      setState((prev) => ({ ...prev, users: [...(prev.users || []), created] }));
      setCurrentUser(created);
      setRole('user');
      setAuthModalMode(null);
      showToast(`Welcome to Last Night Discount, ${created.name}!`);
    } else {
      const idVal = authForm.email.trim().toLowerCase();
      const found = (state.users || []).find(
        (u) => (u.email.toLowerCase() === idVal || u.mobile === authForm.email.trim()) && u.password === authForm.password
      );
      if (!found) {
        showToast('Invalid credentials. Demo admin: admin@lastnightdiscount.in / admin', 'error');
        return;
      }
      setCurrentUser(found);
      setRole(found.role === 'admin' ? 'admin' : 'user');
      setAuthModalMode(null);
      showToast(`Logged in as ${found.name}`);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRole('user');
    setUserTab('explore');
    showToast('Logged out successfully.');
  };

  const handleAdminUpdateOrderStatus = (orderId, nextStatus) => {
    const idx = ORDER_STATUSES.indexOf(nextStatus);
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, stage: idx >= 0 ? idx : o.stage } : o
      )
    }));
    if (activeTrackingOrder?.id === orderId) {
      setActiveTrackingOrder((prev) => ({ ...prev, status: nextStatus, stage: idx >= 0 ? idx : prev.stage }));
    }
    showToast(`Order ${orderId} updated to "${nextStatus}"`);
  };

  // Admin Inventory actions
  const handleRecordRegularSale = (itemId) => {
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => {
        if (i.id !== itemId || getRemaining(i) <= 0) return i;
        return { ...i, sold: i.sold + 1 };
      })
    }));
  };

  const handleAddPreparedItem = (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    const id = `item-${Date.now()}`;
    const entry = {
      id,
      name: newItem.name.trim(),
      category: newItem.category,
      prepared: Number(newItem.prepared) || 0,
      sold: Number(newItem.sold) || 0,
      rescued: 0,
      regularPrice: Number(newItem.regularPrice) || 100,
      prepTime: newItem.prepTime,
      safeDeadline: hoursFromNowISO(2),
      status: newItem.status,
      weightKgPerUnit: 0.25
    };
    setState((prev) => ({ ...prev, inventory: [entry, ...prev.inventory] }));
    setNewItem({ name: '', category: 'South Indian', prepared: 20, sold: 0, regularPrice: 120, prepTime: '18:00', status: 'Safe' });
    setAddItemOpen(false);
    showToast(`Added ${entry.name} to Prepared Inventory`);
  };

  // Admin Combo Approval actions
  const handleGenerateAICombos = () => {
    const generated = buildCombosFromInventory(state.inventory, state.minMarginPct, state.maxDiscountPct).map((c) => ({
      ...c,
      status: 'Pending'
    }));
    setState((prev) => ({ ...prev, combos: generated }));
    setAdminTab('approvals');
    showToast(`AI generated ${generated.length} safe rescue combos for approval!`);
  };

  const handleUpdateComboStatus = (comboId, status) => {
    setState((prev) => ({
      ...prev,
      combos: prev.combos.map((c) => (c.id === comboId ? { ...c, status } : c))
    }));
    showToast(`Combo marked as ${status}`);
  };

  const handleUpdateComboPrice = (comboId, newPrice) => {
    setState((prev) => ({
      ...prev,
      combos: prev.combos.map((c) => {
        if (c.id !== comboId) return c;
        const p = Math.max(10, Number(newPrice) || c.discountedPrice);
        const pct = Math.max(0, Math.round(((c.originalPrice - p) / c.originalPrice) * 100));
        return { ...c, discountedPrice: p, discountPct: pct };
      })
    }));
  };

  // AI Assistant Chat logic (real deterministic calculations over live inventory)
  const runAICommand = (promptText) => {
    const q = promptText.toLowerCase();
    let reply = '';

    if (q.includes('unsold') || q.includes('risk')) {
      const atRisk = state.inventory.filter((i) => getRemaining(i) > 0);
      const lines = atRisk
        .slice(0, 8)
        .map((i) => `• ${i.name}: ${getRemaining(i)} left (Status: ${i.status}, ₹${i.regularPrice})`)
        .join('\n');
      reply = `Detected ${atRisk.length} items with unsold inventory:\n${lines}`;
    } else if (q.includes('combo') || q.includes('idli') || q.includes('vada') || q.includes('discount')) {
      const sug = buildCombosFromInventory(state.inventory, state.minMarginPct, state.maxDiscountPct);
      const lines = sug
        .slice(0, 5)
        .map((c) => `• ${c.title} — ₹${c.discountedPrice} (was ₹${c.originalPrice}, ${c.discountPct}% OFF, max ${c.maxQty})`)
        .join('\n');
      reply = `Based on live stock & ${state.minMarginPct}% min margin / ${state.maxDiscountPct}% max discount:\n${lines || 'No safe combos available right now.'}`;
    } else if (q.includes('report') || q.includes('analytics') || q.includes('waste')) {
      reply = `Today's Food Waste Report:\n• Total Prepared: ${analytics.totalPrepared} units\n• Regular Sales: ${analytics.totalSold} units\n• Rescued via Combos: ${analytics.totalRescued} units\n• Remaining Unsold: ${analytics.totalRemaining} units\n• Waste Avoided: ${analytics.wasteAvoidedKg.toFixed(2)} kg\n• Rescue Revenue: ₹${analytics.rescuedRevenue}`;
    } else {
      reply = `I analyzed ${state.inventory.length} prepared dishes. You currently have ${analytics.totalRemaining} unsold units across the kitchen. Try asking: "Show today's unsold food", "Create combos", or "Show today's food waste report".`;
    }

    setChatMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: promptText },
      { id: `a-${Date.now() + 1}`, sender: 'ai', text: reply }
    ]);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    runAICommand(chatInput.trim());
    setChatInput('');
  };

  const handleResetDemo = () => {
    const inventory = createInitialInventory();
    setState({
      inventory,
      combos: buildCombosFromInventory(inventory, 20, 60),
      orders: [],
      payments: [],
      users: [
        { id: 'u-admin', name: 'Kitchen Admin', email: 'admin@lastnightdiscount.in', mobile: '9999999999', password: 'admin', role: 'admin' }
      ],
      addresses: [
        { id: 'addr-1', label: 'Home', line: 'Sector 62, Noida, Delhi NCR - 201309' },
        { id: 'addr-2', label: 'Office', line: 'Cyber Hub, DLF Phase 2, Gurugram' }
      ],
      subscription: { plan: 'Free', active: false, nextRenewal: '—' },
      minMarginPct: 20,
      maxDiscountPct: 60
    });
    setCart([]);
    setActiveTrackingOrder(null);
    showToast('Demo data reset to fresh kitchen inventory!');
  };

  const trackingStages = ['Order Placed', 'Kitchen Packing', 'Out for Delivery', 'Delivered'];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans">
      {/* TOAST */}
      {toast && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-[70] px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl border flex items-center gap-2 ${
            toast.type === 'error'
              ? 'bg-red-950/95 border-red-500/40 text-red-200'
              : 'bg-zinc-900/95 border-emerald-500/40 text-emerald-300'
          }`}
        >
          <Icon name={toast.type === 'error' ? 'alertTriangle' : 'checkCircle'} className="w-4 h-4" />
          <span>{toast.msg}</span>
        </div>
      )}

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-emerald-500 flex items-center justify-center shadow-lg">
              <Icon name="leaf" className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <div className="font-bold text-base leading-tight tracking-tight text-white">Last Night Discount</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                {role === 'admin' ? 'Admin Studio' : 'Rescue Meals'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Dev Demo Role Switcher */}
            <div className="hidden md:flex items-center p-1 rounded-xl bg-zinc-900 border border-white/10 text-xs font-bold">
              <button
                onClick={() => setRole('user')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  role === 'user' ? 'bg-orange-500 text-white shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                User Panel
              </button>
              <button
                onClick={() => setRole('admin')}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  role === 'admin' ? 'bg-emerald-500 text-zinc-950 shadow' : 'text-zinc-400 hover:text-white'
                }`}
              >
                Admin Panel (Dev)
              </button>
            </div>

            {!currentUser ? (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => { setAuthModalMode('login'); setAuthForm({ name: '', email: '', mobile: '', password: '', confirmPassword: '', remember: true }); }}
                  className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs font-semibold text-white"
                >
                  Login
                </button>
                <button
                  onClick={() => { setAuthModalMode('signup'); setAuthForm({ name: '', email: '', mobile: '', password: '', confirmPassword: '', remember: true }); }}
                  className="hidden sm:inline-flex px-3 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-zinc-950"
                >
                  Sign Up
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline text-xs font-bold text-zinc-200">{currentUser.name}</span>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-xs text-zinc-400 hover:text-white"
                >
                  Logout
                </button>
              </div>
            )}

            {role === 'user' && (
              <button
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold shadow-lg transition-all"
              >
                <Icon name="shoppingBag" className="w-4 h-4" />
                <span>{cartItemCount}</span>
              </button>
            )}

            {role === 'admin' && (
              <button
                onClick={handleResetDemo}
                title="Reset demo data"
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-400 hover:text-white"
              >
                <Icon name="rotateCcw" className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* =====================================================================
          USER PANEL: RESCUE MEALS – FRESH DEALS
         ===================================================================== */}
      {role === 'user' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
          {/* User Dashboard Sub-Nav */}
          <div className="flex gap-2 overflow-x-auto pb-1 border-b border-white/10">
            {[
              { id: 'explore', label: 'Explore & Rescue Meals' },
              { id: 'orders', label: `My Orders (${state.orders.length})` },
              { id: 'payments', label: `Payment History (${(state.payments || []).length})` },
              { id: 'addresses', label: 'Saved Addresses' },
              { id: 'profile', label: 'Profile & Subscription' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setUserTab(t.id)}
                className={`px-4 py-2 rounded-t-xl text-xs font-bold whitespace-nowrap border-b-2 transition-all ${
                  userTab === t.id
                    ? 'border-orange-500 text-orange-400 bg-orange-500/10'
                    : 'border-transparent text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {userTab === 'explore' && (
            <>
              {/* Savings & Impact Banner */}
              <section className="rounded-3xl bg-gradient-to-br from-emerald-950/70 via-zinc-900 to-orange-950/60 border border-white/10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                    Rescue Meals – Fresh Deals
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                    Save up to 60% on fresh surplus meals tonight
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300">
                    Browse Indian, South Indian, and Indo-Chinese dishes rescued directly from partner kitchens before closing time.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3 text-center shrink-0">
                  <div className="p-3 rounded-2xl bg-zinc-950/70 border border-white/10">
                    <div className="text-lg font-extrabold text-emerald-400">₹{analytics.customerSavings}</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold">Saved</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-zinc-950/70 border border-white/10">
                    <div className="text-lg font-extrabold text-orange-400">{analytics.totalRescued}</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold">Rescued</div>
                  </div>
                  <div className="p-3 rounded-2xl bg-zinc-950/70 border border-white/10">
                    <div className="text-lg font-extrabold text-white">{analytics.wasteAvoidedKg.toFixed(1)}kg</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-bold">Avoided</div>
                  </div>
                </div>
              </section>

              {/* Search, Category Filter & Sort */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                        selectedCategory === cat
                          ? 'bg-orange-500 text-white shadow'
                          : 'bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search dishes..."
                    className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500"
                  />
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white font-semibold"
                  >
                    <option value="recommended">Recommended</option>
                    <option value="discount">Biggest Discount</option>
                    <option value="priceLow">Price: Low to High</option>
                    <option value="endingSoon">Ending Soonest</option>
                  </select>
                </div>
              </div>

              {/* Combos Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleUserCombos.map((c) => (
                  <article key={c.id} className="bg-zinc-900/80 border border-white/10 rounded-3xl overflow-hidden flex flex-col hover:border-orange-500/40 transition-all">
                    <div className="relative h-48 overflow-hidden bg-zinc-800">
                      <img src={c.image} alt={c.title} className="w-full h-full object-cover" />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-400 text-zinc-950 text-[11px] font-extrabold">
                          {c.discountPct}% OFF
                        </span>
                        <span className="px-2 py-1 rounded-lg bg-zinc-950/80 text-white text-[10px] font-bold">
                          {formatCountdown(c.deadline)}
                        </span>
                      </div>
                      {c.availableQty <= 5 && (
                        <span className="absolute bottom-3 left-3 px-2 py-0.5 rounded-md bg-orange-500 text-white text-[10px] font-extrabold">
                          Only {c.availableQty} left!
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <div className="text-[10px] font-bold uppercase text-orange-400 mb-1">
                          {c.category} • {c.restaurantName}
                        </div>
                        <h3 className="font-bold text-base text-white">{c.title}</h3>
                        <p className="text-xs text-zinc-400 mt-1 line-clamp-2">{c.subtitle}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-white/10">
                        <div>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-lg font-extrabold text-white">₹{c.discountedPrice}</span>
                            <span className="text-xs text-zinc-500 line-through">₹{c.originalPrice}</span>
                          </div>
                          <div className="text-[10px] text-emerald-400 font-bold">Avail: {c.availableQty}</div>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setSelectedComboModal(c)}
                            className="px-2.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold"
                          >
                            Details
                          </button>
                          <button
                            onClick={() => handleAddToCart(c)}
                            className="px-3.5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {visibleUserCombos.length === 0 && (
                <div className="text-center py-16 bg-zinc-900/50 rounded-3xl border border-white/10">
                  <div className="font-bold text-zinc-300">No rescue deals match your filter right now.</div>
                  <button
                    onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
                    className="mt-3 px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold"
                  >
                    Reset Filters
                  </button>
                </div>
              )}
            </>
          )}

          {userTab === 'orders' && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">My Orders & Tracking</h2>
              {state.orders.length === 0 ? (
                <div className="p-8 text-center rounded-3xl bg-zinc-900 border border-white/10 text-zinc-400 text-sm">
                  No orders yet. Explore Rescue Meals to place your first order!
                </div>
              ) : (
                state.orders.map((o) => (
                  <div key={o.id} className="p-5 rounded-2xl bg-zinc-900 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="font-mono text-orange-400">{o.id}</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300">{o.status}</span>
                      </div>
                      <div className="text-sm text-white font-semibold">{o.items.map((i) => `${i.title} x${i.qty}`).join(', ')}</div>
                      <div className="text-xs text-zinc-400">{o.restaurant} • {o.address} • {o.paymentMethod} ({o.paymentStatus})</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-extrabold text-white">₹{o.total}</span>
                      <button
                        onClick={() => setActiveTrackingOrder(o)}
                        className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white text-xs font-bold"
                      >
                        Track Order
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          )}

          {userTab === 'payments' && (
            <section className="space-y-3">
              <h2 className="text-xl font-bold text-white">Payment History (Sandbox / Demo Mode)</h2>
              <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-white/[0.03] border-b border-white/10 text-zinc-400 uppercase">
                    <tr>
                      <th className="p-4">Payment ID</th>
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Method</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Status</th>
                      <th className="p-4">Refund</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10">
                    {(state.payments || []).length === 0 ? (
                      <tr><td colSpan="6" className="p-6 text-center text-zinc-500">No payment records yet.</td></tr>
                    ) : (
                      (state.payments || []).map((p) => (
                        <tr key={p.id}>
                          <td className="p-4 font-mono text-white">{p.id}</td>
                          <td className="p-4 font-mono text-orange-400">{p.orderId}</td>
                          <td className="p-4 text-zinc-300">{p.method}</td>
                          <td className="p-4 font-bold text-white">₹{p.amount}</td>
                          <td className="p-4 text-emerald-400 font-bold">{p.status}</td>
                          <td className="p-4 text-zinc-400">{p.refundStatus}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {userTab === 'addresses' && (
            <section className="space-y-4 max-w-2xl">
              <h2 className="text-xl font-bold text-white">Saved Addresses</h2>
              <div className="space-y-2">
                {(state.addresses || []).map((a) => (
                  <div key={a.id} className="p-4 rounded-2xl bg-zinc-900 border border-white/10 flex justify-between items-center">
                    <div>
                      <div className="font-bold text-sm text-white">{a.label}</div>
                      <div className="text-xs text-zinc-400">{a.line}</div>
                    </div>
                    <button
                      onClick={() => { setSelectedAddressId(a.id); showToast(`Default address set to ${a.label}`); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold ${selectedAddressId === a.id ? 'bg-emerald-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'}`}
                    >
                      {selectedAddressId === a.id ? 'Selected' : 'Use'}
                    </button>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newAddress.label.trim() || !newAddress.line.trim()) return;
                  const entry = { id: `addr-${Date.now()}`, label: newAddress.label.trim(), line: newAddress.line.trim() };
                  setState((prev) => ({ ...prev, addresses: [...(prev.addresses || []), entry] }));
                  setNewAddress({ label: '', line: '' });
                  showToast('Address saved!');
                }}
                className="p-4 rounded-2xl bg-zinc-900 border border-white/10 space-y-3"
              >
                <div className="font-bold text-sm text-white">Add New Address</div>
                <input
                  type="text"
                  placeholder="Label (e.g., Hostel, Work)"
                  value={newAddress.label}
                  onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Full delivery address"
                  value={newAddress.line}
                  onChange={(e) => setNewAddress({ ...newAddress, line: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-orange-500 text-white text-xs font-bold">
                  Save Address
                </button>
              </form>
            </section>
          )}

          {userTab === 'profile' && (
            <section className="grid sm:grid-cols-2 gap-4 max-w-3xl">
              <div className="p-5 rounded-3xl bg-zinc-900 border border-white/10 space-y-2">
                <h3 className="font-bold text-white">My Profile</h3>
                <div className="text-xs text-zinc-400">Name: <span className="text-white font-semibold">{currentUser?.name || 'Guest Customer'}</span></div>
                <div className="text-xs text-zinc-400">Email: <span className="text-white font-semibold">{currentUser?.email || 'Not signed in'}</span></div>
                <div className="text-xs text-zinc-400">Role: <span className="text-emerald-400 font-bold uppercase">{currentUser?.role || 'guest'}</span></div>
              </div>
              <div className="p-5 rounded-3xl bg-zinc-900 border border-white/10 space-y-2">
                <h3 className="font-bold text-white">Subscription Management</h3>
                <div className="text-xs text-zinc-400">Current Plan: <span className="text-orange-400 font-bold">{state.subscription?.plan || 'Free'}</span></div>
                <button
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      subscription: { plan: prev.subscription?.active ? 'Free' : 'NightSaver Plus (₹99/mo)', active: !prev.subscription?.active, nextRenewal: 'Next Month' }
                    }));
                    showToast('Subscription status updated!');
                  }}
                  className="mt-2 px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-extrabold"
                >
                  {state.subscription?.active ? 'Cancel Subscription' : 'Activate NightSaver Plus'}
                </button>
              </div>
            </section>
          )}
        </main>
      )}

      {/* =====================================================================
          ADMIN PANEL: RESTAURANT STUDIO
         ===================================================================== */}
      {role === 'admin' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-white">Partner Inventory & AI Studio</h1>
              <p className="text-xs text-zinc-400 mt-0.5">
                Prepared Inventory → AI Analysis → Approval → Live User Marketplace
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setAddItemOpen(true)}
                className="px-4 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5"
              >
                <Icon name="plus" className="w-4 h-4 text-emerald-400" /> Add Prepared Item
              </button>
              <button
                onClick={handleGenerateAICombos}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-extrabold flex items-center gap-1.5 shadow"
              >
                <Icon name="sparkles" className="w-4 h-4" /> Generate AI Combos
              </button>
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 border-b border-white/10">
            {[
              { id: 'inventory', label: 'Prepared Inventory', icon: 'package' },
              { id: 'approvals', label: `Combo Approvals (${state.combos.length})`, icon: 'shieldCheck' },
              { id: 'orders', label: `Orders (${state.orders.length})`, icon: 'receipt' },
              { id: 'payments', label: `Payments (${(state.payments || []).length})`, icon: 'tag' },
              { id: 'ai', label: 'AI Waste Assistant', icon: 'bot' },
              { id: 'analytics', label: 'Waste Analytics', icon: 'barChart' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setAdminTab(t.id)}
                className={`px-4 py-2.5 rounded-t-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap border-b-2 transition-all ${
                  adminTab === t.id
                    ? 'border-emerald-400 text-emerald-300 bg-emerald-500/10'
                    : 'border-transparent text-zinc-400 hover:text-white'
                }`}
              >
                <Icon name={t.icon} className="w-4 h-4" />
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: INVENTORY */}
          {adminTab === 'inventory' && (
            <div className="bg-zinc-900/80 border border-white/10 rounded-3xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-white/[0.03] border-b border-white/10 text-zinc-400 uppercase tracking-wider">
                      <th className="p-4">Food Item</th>
                      <th className="p-4">Category</th>
                      <th className="p-4 text-center">Prepared</th>
                      <th className="p-4 text-center">Sold</th>
                      <th className="p-4 text-center">Rescued</th>
                      <th className="p-4 text-center">Remaining</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {state.inventory.map((item) => {
                      const rem = getRemaining(item);
                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02]">
                          <td className="p-4 font-bold text-white">{item.name}</td>
                          <td className="p-4 text-zinc-400">{item.category}</td>
                          <td className="p-4 text-center font-mono text-zinc-300">{item.prepared}</td>
                          <td className="p-4 text-center font-mono text-zinc-300">{item.sold}</td>
                          <td className="p-4 text-center font-mono text-emerald-400">{item.rescued || 0}</td>
                          <td className="p-4 text-center font-mono font-bold text-orange-400">{rem}</td>
                          <td className="p-4 font-mono text-zinc-200">₹{item.regularPrice}</td>
                          <td className="p-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                item.status === 'At Risk'
                                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                                  : 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleRecordRegularSale(item.id)}
                              disabled={rem <= 0}
                              className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 text-white font-bold text-[11px]"
                            >
                              +1 Sale
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: APPROVALS */}
          {adminTab === 'approvals' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 p-4 rounded-2xl bg-zinc-900 border border-white/10 text-xs">
                <label className="flex items-center gap-2 text-zinc-300">
                  Min Margin %:
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={state.minMarginPct}
                    onChange={(e) => setState((prev) => ({ ...prev, minMarginPct: Number(e.target.value) || 20 }))}
                    className="w-16 px-2 py-1 rounded-lg bg-zinc-950 border border-white/10 text-white font-mono"
                  />
                </label>
                <label className="flex items-center gap-2 text-zinc-300">
                  Max Discount %:
                  <input
                    type="number"
                    min="10"
                    max="80"
                    value={state.maxDiscountPct}
                    onChange={(e) => setState((prev) => ({ ...prev, maxDiscountPct: Number(e.target.value) || 60 }))}
                    className="w-16 px-2 py-1 rounded-lg bg-zinc-950 border border-white/10 text-white font-mono"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {enrichedCombos.map((c) => (
                  <div key={c.id} className="p-4 rounded-2xl bg-zinc-900 border border-white/10 flex flex-col justify-between gap-3">
                    <div className="flex gap-3">
                      <img src={c.image} alt={c.title} className="w-20 h-20 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-bold uppercase text-orange-400">{c.category}</span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              c.status === 'Published'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : c.status === 'Rejected'
                                  ? 'bg-red-500/20 text-red-300'
                                  : 'bg-amber-500/20 text-amber-300'
                            }`}
                          >
                            {c.status}
                          </span>
                        </div>
                        <div className="font-bold text-sm text-white truncate">{c.title}</div>
                        <div className="text-[11px] text-zinc-400 line-clamp-1">{c.subtitle}</div>
                        <div className="text-xs text-zinc-300 mt-1">
                          Max Safe Qty: <strong className="text-white">{c.availableQty}</strong> • Original: ₹{c.originalPrice}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10">
                      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <span>Price ₹</span>
                        <input
                          type="number"
                          value={c.discountedPrice}
                          onChange={(e) => handleUpdateComboPrice(c.id, e.target.value)}
                          className="w-16 px-2 py-1 rounded-lg bg-zinc-950 border border-white/10 text-white font-bold font-mono"
                        />
                        <span className="text-emerald-400 font-bold">({c.discountPct}% OFF)</span>
                      </div>

                      <div className="flex gap-1.5">
                        <button
                          onClick={() => handleUpdateComboStatus(c.id, 'Published')}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-[11px] font-extrabold"
                        >
                          Approve & Publish
                        </button>
                        <button
                          onClick={() => handleUpdateComboStatus(c.id, 'Paused')}
                          className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] font-bold"
                        >
                          Pause
                        </button>
                        <button
                          onClick={() => handleUpdateComboStatus(c.id, 'Rejected')}
                          className="px-2.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 text-[11px] font-bold"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: ADMIN ORDER MANAGEMENT */}
          {adminTab === 'orders' && (
            <div className="space-y-3">
              {state.orders.length === 0 ? (
                <div className="p-8 text-center rounded-3xl bg-zinc-900 border border-white/10 text-zinc-400 text-sm">
                  No customer orders received yet.
                </div>
              ) : (
                state.orders.map((o) => (
                  <div key={o.id} className="p-4 rounded-2xl bg-zinc-900 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="font-bold text-white"><span className="font-mono text-orange-400">{o.id}</span> • {o.customerName}</div>
                      <div className="text-zinc-400 mt-0.5">{o.items.map((i) => `${i.title} x${i.qty}`).join(', ')} — ₹{o.total}</div>
                    </div>
                    <select
                      value={o.status}
                      onChange={(e) => handleAdminUpdateOrderStatus(o.id, e.target.value)}
                      className="px-3 py-2 rounded-xl bg-zinc-950 border border-white/10 text-white font-semibold"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB: ADMIN PAYMENT RECORDS */}
          {adminTab === 'payments' && (
            <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] border-b border-white/10 text-zinc-400 uppercase">
                  <tr>
                    <th className="p-4">Payment ID</th>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Method</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {(state.payments || []).length === 0 ? (
                    <tr><td colSpan="5" className="p-6 text-center text-zinc-500">No payments recorded yet.</td></tr>
                  ) : (
                    (state.payments || []).map((p) => (
                      <tr key={p.id}>
                        <td className="p-4 font-mono text-white">{p.id}</td>
                        <td className="p-4 font-mono text-orange-400">{p.orderId}</td>
                        <td className="p-4 text-zinc-300">{p.method}</td>
                        <td className="p-4 font-bold text-white">₹{p.amount}</td>
                        <td className="p-4 text-emerald-400 font-bold">{p.status}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* TAB 3: AI ASSISTANT CHAT */}
          {adminTab === 'ai' && (
            <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden flex flex-col h-[520px]">
              <div className="p-4 border-b border-white/10 flex flex-wrap gap-2 bg-zinc-950/50">
                {[
                  "Show today's unsold food.",
                  'Create combos using remaining idli and vada.',
                  'Suggest discounts for remaining food.',
                  "Show today's food waste report."
                ].map((cmd) => (
                  <button
                    key={cmd}
                    onClick={() => runAICommand(cmd)}
                    className="px-3 py-1.5 rounded-full bg-zinc-800 hover:bg-emerald-500/20 border border-white/10 text-[11px] font-semibold text-zinc-200"
                  >
                    {cmd}
                  </button>
                ))}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
                {chatMessages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[85%] p-3.5 rounded-2xl whitespace-pre-line leading-relaxed ${
                      m.sender === 'user'
                        ? 'ml-auto bg-orange-500 text-white font-semibold'
                        : 'bg-zinc-950 border border-white/10 text-zinc-200'
                    }`}
                  >
                    {m.text}
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleChatSubmit} className="p-3 border-t border-white/10 flex gap-2 bg-zinc-950/60">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about unsold food, discounts, or waste report..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs">
                  <Icon name="send" className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: ANALYTICS */}
          {adminTab === 'analytics' && (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: 'Total Food Prepared', value: analytics.totalPrepared, color: 'text-white' },
                { label: 'Regular Food Sold', value: analytics.totalSold, color: 'text-zinc-200' },
                { label: 'Rescued via Combos', value: analytics.totalRescued, color: 'text-emerald-400' },
                { label: 'Unsold Remaining', value: analytics.totalRemaining, color: 'text-orange-400' },
                { label: 'Waste Avoided (Est.)', value: `${analytics.wasteAvoidedKg.toFixed(2)} kg`, color: 'text-emerald-300' },
                { label: 'Rescue Combo Revenue', value: `₹${analytics.rescuedRevenue}`, color: 'text-orange-300' }
              ].map((stat) => (
                <div key={stat.label} className="p-5 rounded-3xl bg-zinc-900 border border-white/10">
                  <div className="text-xs text-zinc-400 font-semibold">{stat.label}</div>
                  <div className={`text-3xl font-extrabold mt-2 ${stat.color}`}>{stat.value}</div>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* COMBO DETAILS MODAL */}
      {selectedComboModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl">
            <div className="relative h-52">
              <img src={selectedComboModal.image} alt={selectedComboModal.title} className="w-full h-full object-cover" />
              <button
                onClick={() => setSelectedComboModal(null)}
                className="absolute top-3 right-3 p-2 rounded-full bg-zinc-950/80 text-white"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="text-[10px] font-bold uppercase text-orange-400">{selectedComboModal.category}</div>
                <h3 className="text-xl font-bold text-white">{selectedComboModal.title}</h3>
                <p className="text-xs text-zinc-400 mt-1">{selectedComboModal.subtitle}</p>
              </div>
              <div className="p-3 rounded-2xl bg-zinc-950 border border-white/10 space-y-1.5 text-xs">
                <div className="font-bold text-zinc-300 mb-1">Included Fresh Items:</div>
                {selectedComboModal.ingredients.map((ing) => (
                  <div key={ing.itemId} className="flex justify-between text-zinc-400">
                    <span>{inventoryMap[ing.itemId]?.name || ing.itemId}</span>
                    <span className="font-bold text-white">x{ing.qty}</span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => { handleAddToCart(selectedComboModal); setSelectedComboModal(null); }}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold text-sm"
              >
                Add to Cart • ₹{selectedComboModal.discountedPrice}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CART DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setCartOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside className="relative w-full max-w-md bg-zinc-950 border-l border-white/10 h-full flex flex-col">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="font-bold text-lg text-white">Your Rescue Cart</div>
              <button onClick={() => setCartOpen(false)} className="p-2 rounded-xl hover:bg-white/10 text-zinc-400">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-zinc-500 text-sm">Your cart is empty.</div>
              ) : (
                cart.map((line) => (
                  <div key={line.combo.id} className="p-3 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-white truncate">{line.combo.title}</div>
                      <div className="text-xs text-zinc-400">₹{line.combo.discountedPrice} each</div>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-950 rounded-xl border border-white/10 p-1">
                      <button onClick={() => handleUpdateCartQty(line.combo.id, -1)} className="w-6 h-6 text-zinc-300 font-bold">−</button>
                      <span className="w-5 text-center text-xs font-bold">{line.qty}</span>
                      <button onClick={() => handleUpdateCartQty(line.combo.id, 1)} className="w-6 h-6 text-orange-400 font-bold">+</button>
                    </div>
                  </div>
                ))
              )}

              {cart.length > 0 && (
                <div className="pt-2 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      placeholder="Promo code (RESCUE10)"
                      className="flex-1 px-3 py-2 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white"
                    />
                    <button onClick={handleApplyPromo} className="px-3.5 py-2 rounded-xl bg-zinc-800 text-emerald-400 text-xs font-bold">
                      Apply
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-bold">
                    {['UPI', 'Debit Card', 'Credit Card', 'Net Banking', 'Cash on Delivery'].map((m) => (
                      <button
                        key={m}
                        onClick={() => setPaymentMethod(m)}
                        className={`py-2 px-1 rounded-xl border ${
                          paymentMethod === m ? 'border-orange-500 bg-orange-500/20 text-white' : 'border-white/10 bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <div className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-xl p-2">
                    Sandbox / Demo Mode: No real card details are stored or charged. Integrate Razorpay backend keys for live payments.
                  </div>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-white/10 bg-zinc-900/80 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400"><span>MRP Subtotal</span><span>₹{cartSubtotal}</span></div>
              <div className="flex justify-between text-emerald-400 font-bold"><span>Rescue Discount</span><span>-₹{cartRescueSavings}</span></div>
              {promoDiscount > 0 && <div className="flex justify-between text-emerald-400 font-bold"><span>RESCUE10</span><span>-₹{promoDiscount}</span></div>}
              <div className="flex justify-between text-zinc-400"><span>Platform Fee</span><span>₹{platformFee}</span></div>
              <div className="flex justify-between pt-2 border-t border-white/10 text-base font-extrabold text-white"><span>Total</span><span>₹{cartGrandTotal}</span></div>
              <button
                onClick={handlePlaceOrder}
                disabled={cart.length === 0}
                className="w-full mt-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-zinc-950 font-extrabold text-sm"
              >
                Place Order ({paymentMethod}) • ₹{cartGrandTotal}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* MY ORDERS DRAWER */}
      {ordersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div onClick={() => setOrdersOpen(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <aside className="relative w-full max-w-md bg-zinc-950 border-l border-white/10 h-full flex flex-col">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <div className="font-bold text-lg text-white">My Orders</div>
              <button onClick={() => setOrdersOpen(false)} className="p-2 rounded-xl hover:bg-white/10 text-zinc-400">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {state.orders.length === 0 ? (
                <div className="text-center py-16 text-zinc-500 text-sm">No orders placed yet.</div>
              ) : (
                state.orders.map((o) => (
                  <div key={o.id} className="p-4 rounded-2xl bg-zinc-900 border border-white/10 space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-orange-400 font-mono">{o.id}</span>
                      <span className="text-zinc-400">{o.createdAt}</span>
                    </div>
                    <div className="text-xs text-zinc-300">{o.items.map((i) => `${i.title} x${i.qty}`).join(', ')}</div>
                    <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
                      <span className="font-bold text-white">₹{o.total} ({o.paymentMethod})</span>
                      <button
                        onClick={() => { setOrdersOpen(false); setActiveTrackingOrder(o); }}
                        className="text-emerald-400 font-bold"
                      >
                        Track Order →
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {/* LIVE ORDER TRACKING MODAL */}
      {activeTrackingOrder && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-orange-400 font-bold">{activeTrackingOrder.id}</div>
                <h3 className="text-lg font-bold text-white">Order Tracking Timeline</h3>
                <div className="text-[11px] text-zinc-400">{activeTrackingOrder.paymentStatus} • ETA: {activeTrackingOrder.eta || '25 mins'}</div>
              </div>
              <button onClick={() => setActiveTrackingOrder(null)} className="p-2 rounded-xl hover:bg-white/10 text-zinc-400">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {ORDER_STATUSES.slice(0, 6).map((st, idx) => (
                <div key={st} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      idx <= activeTrackingOrder.stage ? 'bg-emerald-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {idx <= activeTrackingOrder.stage ? '✓' : idx + 1}
                  </div>
                  <div className={`text-xs font-bold ${idx <= activeTrackingOrder.stage ? 'text-white' : 'text-zinc-500'}`}>
                    {st}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL (LOGIN / SIGN UP) */}
      {authModalMode && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleAuthSubmit} className="w-full max-w-md bg-zinc-900 border border-white/15 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white">{authModalMode === 'signup' ? 'Create Last Night Discount Account' : 'Login to Last Night Discount'}</h3>
              <button type="button" onClick={() => setAuthModalMode(null)} className="p-2 rounded-xl hover:bg-white/10 text-zinc-400">
                <Icon name="x" className="w-5 h-5" />
              </button>
            </div>

            {authModalMode === 'signup' && (
              <>
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                />
                <input
                  type="tel"
                  placeholder="Mobile Number"
                  value={authForm.mobile}
                  onChange={(e) => setAuthForm({ ...authForm, mobile: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
                />
              </>
            )}

            <input
              required
              type="text"
              placeholder={authModalMode === 'signup' ? 'Email Address' : 'Email or Mobile Number'}
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
            />

            <div className="relative">
              <input
                required
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 pr-16 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-orange-400"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            {authModalMode === 'signup' && (
              <input
                required
                type="password"
                placeholder="Confirm Password"
                value={authForm.confirmPassword}
                onChange={(e) => setAuthForm({ ...authForm, confirmPassword: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/10 text-xs text-white"
              />
            )}

            <button type="submit" className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-sm">
              {authModalMode === 'signup' ? 'Create Account' : 'Login'}
            </button>

            <div className="text-center text-xs text-zinc-400">
              Demo Admin: <span className="text-zinc-200 font-mono">admin@lastnightdiscount.in / admin</span>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
