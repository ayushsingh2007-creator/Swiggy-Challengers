import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// INLINE LUCIDE-STYLE SVG ICONS (Zero external dependency risk)
// ============================================================================
const Icon = ({ name, className = 'w-4 h-4' }) => {
  const paths = {
    leaf: <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10ZM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    moon: <path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.5 8.5 0 1 0 20.9 13Z" />,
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

function FoodHero3D() {
  const handlePointerMove = (event) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty('--pointer-x', `${(x * 8).toFixed(1)}deg`);
    event.currentTarget.style.setProperty('--pointer-y', `${(y * -6).toFixed(1)}deg`);
  };

  const resetPointer = (event) => {
    event.currentTarget.style.setProperty('--pointer-x', '0deg');
    event.currentTarget.style.setProperty('--pointer-y', '0deg');
  };

  return (
    <div
      className="hero-3d-stage"
      role="img"
      aria-label="A dimensional bowl of Indian street food with floating herbs, tomato and chilli"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
    >
      <div className="hero-orbit hero-orbit-one" />
      <div className="hero-orbit hero-orbit-two" />
      <div className="hero-stage-glow" />
      <span className="hero-spice hero-spice-one" />
      <span className="hero-spice hero-spice-two" />
      <span className="hero-spice hero-spice-three" />
      <span className="hero-tomato" />
      <span className="hero-chilli" />
      <span className="hero-herb hero-herb-one"><i /><i /><i /></span>
      <span className="hero-herb hero-herb-two"><i /><i /><i /></span>
      <div className="hero-3d-object">
        <div className="hero-plate-shadow" />
        <div className="hero-plate-base" />
        <div className="hero-bowl-shell">
          <div className="hero-bowl-inner">
            <span className="hero-curry" />
            <span className="hero-rice" />
            <span className="hero-idli hero-idli-one" />
            <span className="hero-idli hero-idli-two" />
            <span className="hero-idli hero-idli-three" />
            <span className="hero-tomato-piece hero-tomato-piece-one" />
            <span className="hero-tomato-piece hero-tomato-piece-two" />
            <span className="hero-pepper hero-pepper-one" />
            <span className="hero-pepper hero-pepper-two" />
            <span className="hero-coriander">✦</span>
            <span className="hero-coriander hero-coriander-two">✦</span>
          </div>
          <div className="hero-bowl-rim" />
          <div className="hero-bowl-foot" />
        </div>
      </div>
      <div className="hero-fresh-tag"><span /> Freshly rescued</div>
    </div>
  );
}

const STORAGE_KEY = 'mealmate_v2_state';
const CART_STORAGE_KEY = 'last-night-discount-cart-v1';

const loadSavedCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
    if (!Array.isArray(saved)) return [];
    return saved.filter((line) => line?.combo?.id && Array.isArray(line.combo.ingredients) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 100);
  } catch {
    return [];
  }
};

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
  { id: 'item-chilli-potato', name: 'Chilli Potato', category: 'Indo-Chinese', isVeg: true, prepared: 28, sold: 16, rescued: 0, regularPrice: 110, prepTime: '18:15', safeDeadline: hoursFromNowISO(1.6), status: 'At Risk', weightKgPerUnit: 0.22 },
  { id: 'item-momos', name: 'Momos', category: 'Snacks', isVeg: true, prepared: 40, sold: 15, rescued: 0, regularPrice: 120, prepTime: '18:30', safeDeadline: hoursFromNowISO(1.8), status: 'Safe', weightKgPerUnit: 0.28 }
];

const DEFAULT_MARKETPLACE_BLUEPRINT_IDS = ['bp-idli-saver', 'bp-masala-dosa', 'bp-noodles', 'bp-momos'];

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
    image: 'https://images.unsplash.com/photo-1680359873197-c3eb21ec05c0?auto=format&fit=crop&w=900&q=80',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Medu_Vada_with_chutnies.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Masala_Dosa_cooked_at_home.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Uttapam_1.jpg?width=900',
    gradient: 'from-emerald-950 via-zinc-900 to-amber-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-uttapam', qty: 1 }],
    defaultDiscountPct: 42
  },
  {
    id: 'bp-momos',
    title: 'Momos',
    subtitle: 'Steamed vegetable momos served with a spicy red chutney',
    image: 'https://c.ndtvimg.com/2024-02/26sir6oo_momos-generic_625x300_16_February_24.jpg',
    gradient: 'from-orange-950 via-zinc-900 to-red-950',
    restaurantName: 'Last Night Discount Partner Kitchen',
    isVeg: true,
    ingredients: [{ itemId: 'item-momos', qty: 1 }],
    defaultDiscountPct: 35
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Dal-Makhani.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rajma_Chawal%2C_from_India.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Chole_Bhature-01.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Aaloo_Gobhi.JPG?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Mix_veg.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Paneer_Chilli.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Veg_manchurian_recipe.jpg?width=900',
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
    image: 'https://commons.wikimedia.org/wiki/Special:FilePath/Chilli_Potato.jpg?width=900',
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

const buildCombosFromInventory = (inventory, minMarginPct = 20, maxDiscountPct = 60, blueprintIds = null) => {
  const itemMap = Object.fromEntries(inventory.map((i) => [i.id, i]));
  const results = [];

  COMBO_BLUEPRINTS.forEach((bp) => {
    if (blueprintIds && !blueprintIds.includes(bp.id)) return;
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
        const seededInventory = createInitialInventory();
        const inventoryWithFreshDemoDeadlines = parsed.inventory.map((item) => {
          const seed = seededInventory.find((candidate) => candidate.id === item.id);
          const deadlinePassed = item.safeDeadline && Date.parse(item.safeDeadline) <= Date.now();
          return seed && deadlinePassed && ['Safe', 'At Risk'].includes(item.status)
            ? { ...item, safeDeadline: seed.safeDeadline }
            : item;
        });
        const inventory = inventoryWithFreshDemoDeadlines.some((item) => item.id === 'item-momos')
          ? inventoryWithFreshDemoDeadlines
          : [...inventoryWithFreshDemoDeadlines, seededInventory.find((item) => item.id === 'item-momos')];
        const defaults = buildCombosFromInventory(inventory, parsed.minMarginPct ?? 20, parsed.maxDiscountPct ?? 60, DEFAULT_MARKETPLACE_BLUEPRINT_IDS);
        const freshDefaultsByBlueprint = new Map(defaults.map((combo) => [combo.blueprintId, combo]));
        const existing = Array.isArray(parsed.combos) ? parsed.combos : [];
        const retained = existing.filter((combo) => combo.status !== 'Rejected' && (!combo.blueprintId || DEFAULT_MARKETPLACE_BLUEPRINT_IDS.includes(combo.blueprintId) || combo.adminApproved === true || combo.status === 'Pending'))
          .map((combo) => {
            const blueprint = COMBO_BLUEPRINTS.find((item) => item.id === combo.blueprintId);
            const fresh = freshDefaultsByBlueprint.get(combo.blueprintId);
            return blueprint ? {
              ...combo,
              image: blueprint.image,
              deadline: fresh?.deadline || combo.deadline,
              maxQty: fresh?.maxQty ?? combo.maxQty,
              publishedQty: combo.status === 'Published' ? (fresh?.maxQty ?? combo.publishedQty) : combo.publishedQty
            } : combo;
          });
        const uniqueRetained = [...new Map(retained
          .sort((a, b) => ({ Paused: 0, Pending: 1, Published: 2 }[a.status] ?? 0) - ({ Paused: 0, Pending: 1, Published: 2 }[b.status] ?? 0))
          .map((combo) => [combo.blueprintId || combo.id, combo])).values()];
        const combos = [...uniqueRetained, ...defaults.filter((combo) => !uniqueRetained.some((item) => item.blueprintId === combo.blueprintId))];
        return { ...parsed, inventory, combos };
      }
    }
  } catch (e) {
    // Fallback to seed data
  }
  const inventory = createInitialInventory();
  return {
    inventory,
    combos: buildCombosFromInventory(inventory, 20, 60, DEFAULT_MARKETPLACE_BLUEPRINT_IDS),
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
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('lnd-theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch { /* Storage can be unavailable in private browsing. */ }
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });
  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [userTab, setUserTab] = useState('explore'); // 'explore' | 'orders' | 'payments' | 'addresses' | 'profile'
  const [adminTab, setAdminTab] = useState('inventory'); // 'inventory' | 'approvals' | 'orders' | 'payments' | 'ai' | 'analytics' | 'launch'
  const [state, setState] = useState(loadInitialState);
  const [launchChecklist, setLaunchChecklist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lnd-launch-checklist') || '{}'); }
    catch { return {}; }
  });
  const [launchCosts, setLaunchCosts] = useState(() => {
    try { return JSON.parse(localStorage.getItem('lnd-launch-costs') || '{"onboarding":"","incentives":"","fulfilment":"","integration":""}'); }
    catch { return { onboarding: '', incentives: '', fulfilment: '', integration: '' }; }
  });
  const [swiggyMcp, setSwiggyMcp] = useState({ connected: false, tools: [], loading: false, message: 'Sign in as admin to check Swiggy MCP.' });
  const [swiggyQuery, setSwiggyQuery] = useState('');
  const [swiggySearchTool, setSwiggySearchTool] = useState('search_restaurants');
  const [swiggySearchResult, setSwiggySearchResult] = useState(null);
  const [swiggySearchBusy, setSwiggySearchBusy] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem('lnd-theme', theme); } catch { /* Theme still works for this session. */ }
  }, [theme]);

  useEffect(() => {
    try { localStorage.setItem('lnd-launch-checklist', JSON.stringify(launchChecklist)); } catch { /* Keep this playbook usable for the current session. */ }
  }, [launchChecklist]);

  useEffect(() => {
    try { localStorage.setItem('lnd-launch-costs', JSON.stringify(launchCosts)); } catch { /* Keep this playbook usable for the current session. */ }
  }, [launchCosts]);

  // Auth state
  const [currentUser, setCurrentUser] = useState(null);
  const [backendToken, setBackendToken] = useState('');
  const [authModalMode, setAuthModalMode] = useState(null); // 'login' | 'signup' | null
  const [showPassword, setShowPassword] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', mobile: '', password: '', confirmPassword: '', remember: true });

  useEffect(() => {
    if (role !== 'admin' || adminTab !== 'launch' || !backendToken) return;
    let active = true;
    const refresh = async () => {
      setSwiggyMcp((previous) => ({ ...previous, loading: true }));
      try {
        const response = await fetch('/api/mcp/swiggy/status', { headers: { authorization: `Bearer ${backendToken}` } });
        const payload = await response.json();
        if (active) setSwiggyMcp({ ...payload, loading: false });
      } catch {
        if (active) setSwiggyMcp({ connected: false, tools: [], loading: false, message: 'Swiggy MCP endpoint is not reachable.' });
      }
    };
    const onConnected = (event) => { if (event.origin === window.location.origin && event.data === 'lnd-swiggy-connected') refresh(); };
    window.addEventListener('message', onConnected);
    refresh();
    return () => { active = false; window.removeEventListener('message', onConnected); };
  }, [role, adminTab, backendToken]);

  // User Panel state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended');
  const [cart, setCart] = useState(loadSavedCart);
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
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);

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
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProviderStatus, setAiProviderStatus] = useState('Checking AI service…');
  const [aiSuggestions, setAiSuggestions] = useState([]);
  const [aiActivity, setAiActivity] = useState([]);
  const [conversationId, setConversationId] = useState(`conv-${Date.now().toString(36)}`);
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

  // Load only admin-published database offers into the customer marketplace.
  useEffect(() => {
    let active = true;
    const refreshOffers = async () => {
      try {
        const response = await fetch('/api/marketplace/offers');
        if (!response.ok) return;
        const payload = await response.json();
        if (!active || !Array.isArray(payload.items)) return;
        setState((prev) => {
          const currentPublished = prev.combos.filter((combo) => combo.sourceSuggestionId || String(combo.id).startsWith('ai-offer-'));
          if (currentPublished.map((offer) => offer.id).join('|') === payload.items.map((offer) => offer.id).join('|')) return prev;
          return {
            ...prev,
            combos: [...prev.combos.filter((combo) => !combo.sourceSuggestionId && !String(combo.id).startsWith('ai-offer-')), ...payload.items]
          };
        });
      } catch {
        // Keep the local demo marketplace available if the API is offline.
      }
    };
    refreshOffers();
    const interval = setInterval(refreshOffers, 15000);
    return () => { active = false; clearInterval(interval); };
  }, []);

  // Keep the server-side SQLite snapshot in sync after an authenticated admin session.
  useEffect(() => {
    if (!backendToken) return;
    fetch('/api/admin/snapshot', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${backendToken}` },
      body: JSON.stringify({ inventory: state.inventory, orders: state.orders })
    }).catch(() => {});
  }, [backendToken, state.inventory, state.orders]);

  useEffect(() => {
    if (role !== 'admin' || adminTab !== 'ai') return;
    fetch('/api/health').then((response) => response.json()).then((health) => {
      const provider = health.provider;
      setAiProviderStatus(provider?.credentialsConfigured && provider?.modelConfigured
        ? `${provider.name} · server model configured`
        : 'Rule-based fallback · AI credentials/model not configured');
    }).catch(() => setAiProviderStatus('AI backend unavailable'));
    if (backendToken) {
      const headers = { authorization: `Bearer ${backendToken}` };
      fetch('/api/ai/suggestions', { headers }).then((response) => response.json()).then((payload) => setAiSuggestions(payload.items || [])).catch(() => {});
      fetch('/api/ai/activity', { headers }).then((response) => response.json()).then((payload) => setAiActivity(payload.items || [])).catch(() => {});
      fetch('/api/admin/offers', { headers }).then((response) => response.json()).then((payload) => {
        const offers = (payload.items || []).map((item) => item.offer).filter(Boolean);
        if (offers.length) setState((prev) => ({ ...prev, combos: [...offers.filter((offer) => !prev.combos.some((combo) => combo.id === offer.id)), ...prev.combos] }));
      }).catch(() => {});
    }
  }, [role, adminTab, backendToken]);

  // Persist state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Keep checkout usable when browser storage is unavailable.
    }
  }, [cart]);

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
  const categories = ['All', 'South Indian', 'Indian', 'Indo-Chinese', 'Snacks'];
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
  const campusRescuePoints = state.orders.reduce((points, order) => (
    order.paymentStatus === 'Payment Complete' ? points + Math.floor((order.savings || 0) / 10) : points
  ), 0);
  const launchCostTotal = Object.values(launchCosts).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const launchChecklistItems = [
    { id: 'menu', title: 'Choose a small, reliable starter menu', detail: 'Start with dishes the kitchen can prepare consistently.' },
    { id: 'handoff', title: 'Set a clear rescue window and handoff', detail: 'Confirm safe holding, cutoff time, pickup instructions and delivery coverage.' },
    { id: 'channel', title: 'Choose permitted first-buyer channels', detail: 'Use the kitchen’s own audience and campus communities only with their permission.' },
    { id: 'offer', title: 'Publish a limited first offer', detail: 'Use approved stock, a clear price and a real expiry window.' },
    { id: 'measure', title: 'Record fulfilment and true costs', detail: 'Include incentives, packaging, fulfilment, support and food costs.' },
    { id: 'repeat', title: 'Review reorders before expanding', detail: 'Grow the menu or delivery area only after reliability and contribution are known.' },
  ];
  const launchReadyCount = launchChecklistItems.filter((item) => launchChecklist[item.id]).length;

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
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      createdAtIso: new Date().toISOString()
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

  const handleAuthSubmit = async (e) => {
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
      let authenticatedUser = found;
      let adminSession = '';
      if (!found || found.role === 'admin') {
        try {
          const response = await fetch('/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: authForm.email.trim(), password: authForm.password }) });
          const payload = await response.json();
          if (response.ok && payload.token) {
            adminSession = payload.token;
            authenticatedUser = found?.role === 'admin' ? found : { id: 'server-admin', name: 'Kitchen Admin', email: authForm.email.trim().toLowerCase(), role: 'admin' };
          }
        } catch {
          // Existing local demo credentials remain available when server auth is not configured.
        }
      }
      const isDemoAdminFallback = found?.role === 'admin'
        && found.email.toLowerCase() === 'admin@lastnightdiscount.in'
        && authForm.password === 'admin';
      if (!authenticatedUser || (authenticatedUser.role === 'admin' && !adminSession && !isDemoAdminFallback)) {
        setBackendToken('');
        showToast('Admin access requires successful server authentication. Check ADMIN_EMAIL, ADMIN_PASSWORD, and SESSION_SECRET in .env.', 'error');
        return;
      }
      setCurrentUser(authenticatedUser);
      setRole(authenticatedUser.role === 'admin' ? 'admin' : 'user');
      setAuthModalMode(null);
      if (authenticatedUser.role === 'admin') {
        setBackendToken(adminSession);
        showToast(adminSession
          ? `Authenticated admin session started for ${authenticatedUser.name}`
          : 'Demo admin opened. Hosted server tools are unavailable; changes stay in this browser.', adminSession ? 'success' : 'info');
      } else {
        setBackendToken('');
        showToast(`Logged in as ${authenticatedUser.name}`);
      }
    }
  };

  const handleLogout = () => {
    setBackendToken('');
    setCurrentUser(null);
    setRole('user');
    setUserTab('explore');
    showToast('Logged out successfully.');
  };

  const handleAdminUpdateOrderStatus = (orderId, nextStatus) => {
    const idx = ORDER_STATUSES.indexOf(nextStatus);
    const isDelivered = nextStatus === 'Delivered';
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: nextStatus, stage: idx >= 0 ? idx : o.stage, ...(isDelivered ? { paymentStatus: 'Payment Complete' } : {}) } : o
      ),
      payments: isDelivered ? (prev.payments || []).map((payment) => payment.orderId === orderId ? { ...payment, status: 'Payment Complete' } : payment) : prev.payments
    }));
    if (activeTrackingOrder?.id === orderId) {
      setActiveTrackingOrder((prev) => ({ ...prev, status: nextStatus, stage: idx >= 0 ? idx : prev.stage, ...(isDelivered ? { paymentStatus: 'Payment Complete' } : {}) }));
    }
    showToast(isDelivered ? `Order ${orderId} delivered. Payment complete.` : `Order ${orderId} updated to "${nextStatus}"`);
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
    let added = 0;
    setState((prev) => {
      const activeBlueprints = new Set(prev.combos.filter((combo) => combo.status !== 'Rejected').map((combo) => combo.blueprintId).filter(Boolean));
      const newOffers = generated.filter((offer) => !activeBlueprints.has(offer.blueprintId));
      added = newOffers.length;
      return { ...prev, combos: [...prev.combos, ...newOffers] };
    });
    setAdminTab('approvals');
    showToast(added ? `AI added ${added} new safe combo${added === 1 ? '' : 's'} for approval.` : 'No new combos: all safe dishes already have an offer.');
  };

  const handleUpdateComboStatus = (comboId, status) => {
    setState((prev) => ({
      ...prev,
      combos: status === 'Rejected'
        ? prev.combos.filter((combo) => combo.id !== comboId)
        : prev.combos.map((combo) => (combo.id === comboId ? { ...combo, status, adminApproved: status === 'Published' } : combo))
    }));
    showToast(status === 'Rejected' ? 'Combo rejected and removed from approval list.' : status === 'Published' ? 'Combo approved and added to the user panel.' : `Combo marked as ${status}`);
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

  // Admin intelligence chat is backed by SQLite tools and a configured provider, with a read-only rule-based demo fallback.
  const sendAIMessage = async (promptText) => {
    const message = promptText.trim();
    if (!message || aiLoading) return;
    setChatMessages((prev) => [...prev, { id: `u-${Date.now()}`, sender: 'user', text: message }]);
    setAiLoading(true);
    try {
      const response = await fetch(backendToken ? '/api/ai/chat' : '/api/ai/demo', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(backendToken ? { authorization: `Bearer ${backendToken}` } : {}) },
        body: JSON.stringify({ message, conversationId })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'The AI service could not answer.');
      const toolResults = payload.toolResults || [];
      const savedSuggestions = toolResults.filter((result) => result.name === 'save_ai_suggestion' && result.result?.saved);
      if (savedSuggestions.length) setAiSuggestions((prev) => [
        ...savedSuggestions.map((result) => ({ id: result.result.suggestionId, status: 'pending', kind: result.result.kind || 'offer', proposal: result.result.proposal || null })),
        ...prev
      ]);
      setChatMessages((prev) => [...prev, { id: `a-${Date.now()}`, sender: 'ai', text: payload.reply, mode: payload.mode, toolResults }]);
      if (payload.mode?.includes('error')) setAiProviderStatus('Provider error · rule-based fallback available');
    } catch (error) {
      setChatMessages((prev) => [...prev, { id: `a-${Date.now()}`, sender: 'ai', text: `AI service error: ${error.message}

Check that the API server is running.`, mode: 'error' }]);
    } finally {
      setAiLoading(false);
    }
  };

  const runAICommand = (promptText) => sendAIMessage(promptText);

  const handleSuggestionDecision = async (suggestionId, action) => {
    const verb = action === 'approve' ? 'revalidate and publish this offer' : 'reject this suggestion';
    if (!window.confirm(`Confirm: ${verb}?`)) return;
    try {
      const response = await fetch(`/api/ai/suggestions/${suggestionId}/${action}`, {
        method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${backendToken}` }, body: '{}'
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Action failed.');
      if (result.publishedOffer) {
        setState((prev) => ({ ...prev, combos: [result.publishedOffer, ...prev.combos.filter((combo) => combo.id !== result.publishedOffer.id)] }));
      }
      setAiSuggestions((prev) => prev.map((item) => item.id === suggestionId ? { ...item, status: action === 'approve' ? 'approved' : 'rejected' } : item));
      showToast(result.message || `Suggestion ${action}d.`);
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const handleNewConversation = async () => {
    const nextId = `conv-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    if (backendToken) {
      await fetch('/api/ai/conversations/new', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${backendToken}` }, body: JSON.stringify({ conversationId: nextId }) }).catch(() => {});
    }
    setConversationId(nextId);
    setChatMessages([{ id: `welcome-${Date.now()}`, sender: 'ai', text: 'New restaurant intelligence session. I will retrieve current inventory and order data for each question.', mode: backendToken ? 'provider' : 'rule_based' }]);
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    const message = chatInput.trim();
    if (!message) return;
    setChatInput('');
    sendAIMessage(message);
  };

  const handleResetDemo = async () => {
    if (resettingDemo) return;
    setResettingDemo(true);
    if (backendToken) {
      try {
        const response = await fetch('/api/admin/demo/reset', {
          method: 'POST',
          headers: { authorization: `Bearer ${backendToken}` }
        });
        const payload = await response.json();
        if (!response.ok) throw new Error(payload.error || 'Could not reset server demo data.');
      } catch (error) {
        setResettingDemo(false);
        showToast(error.message || 'Could not reset demo data.', 'error');
        return;
      }
    }
    const inventory = createInitialInventory();
    setState({
      inventory,
      combos: buildCombosFromInventory(inventory, 20, 60, DEFAULT_MARKETPLACE_BLUEPRINT_IDS),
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
    setPromoCode('');
    setPromoApplied(false);
    setActiveTrackingOrder(null);
    setSelectedComboModal(null);
    setCartOpen(false);
    setOrdersOpen(false);
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('recommended');
    setAiSuggestions([]);
    setAiActivity([]);
    setConversationId(`conv-${Date.now().toString(36)}-reset`);
    setChatMessages([{ id: `welcome-${Date.now()}`, sender: 'ai', text: "Hello! I'm your Last Night Discount AI Food Waste Assistant. Ask me about today's unsold food, safe rescue combos, or waste analytics." }]);
    setResetConfirmOpen(false);
    setResettingDemo(false);
    showToast('Demo data reset to fresh kitchen inventory!');
  };

  const trackingStages = ['Order Placed', 'Kitchen Packing', 'Out for Delivery', 'Delivered', 'Payment Complete'];
  const getTrackingStage = (order) => {
    if (order.paymentStatus === 'Payment Complete') return 4;
    if (order.status === 'Delivered') return 3;
    if (order.status === 'Cancelled') return -1;
    if (order.status === 'Ready for Pickup / Out for Delivery') return 2;
    if (order.status === 'Preparing' || order.status === 'Restaurant Accepted') return 1;
    return 0;
  };

  return (
    <div className="app-shell min-h-screen bg-zinc-950 text-zinc-100 font-sans">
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
      <header className="site-header sticky top-0 z-40 bg-zinc-950/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-emerald-500 flex items-center justify-center shadow-lg">
              <Icon name="leaf" className="w-5 h-5 text-zinc-950" />
            </div>
            <div>
              <div className="font-extrabold text-sm sm:text-base leading-tight tracking-tight text-white">Last Night Discount</div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                {role === 'admin' ? 'Admin Studio' : 'Rescue Meals'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
              className="theme-toggle inline-flex items-center gap-2 rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-2 text-xs font-bold text-zinc-200 transition hover:border-orange-400/50 hover:text-orange-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 sm:px-3"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} className="h-4 w-4" />
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
            {currentUser?.role === 'admin' ? (
              <button
                onClick={() => setRole((activeRole) => activeRole === 'admin' ? 'user' : 'admin')}
                className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 text-[10px] font-extrabold text-emerald-200 transition hover:bg-emerald-500/20 sm:px-3 sm:text-xs"
                aria-label={role === 'admin' ? 'Switch to customer panel' : 'Open admin panel'}
              >
                {role === 'admin' ? 'Customer View' : 'Admin Panel'}
              </button>
            ) : (
              <button
                onClick={() => { setAuthModalMode('login'); setAuthForm({ name: '', email: 'admin@lastnightdiscount.in', mobile: '', password: '', confirmPassword: '', remember: true }); }}
                className="rounded-xl border border-white/10 bg-zinc-900 px-2.5 py-2 text-[10px] font-extrabold text-zinc-200 transition hover:border-emerald-500/30 hover:text-emerald-200 sm:px-3 sm:text-xs"
                aria-label="Admin login"
              >
                Admin Login
              </button>
            )}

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
                onClick={() => setResetConfirmOpen(true)}
                title="Reset demo data"
                aria-label="Reset demo data"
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
                    Campus Rescue – Fresh Deals
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                    Affordable rescue meals for campus evenings
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    Browse end-of-day meals, compare the price and cutoff, then choose pickup or delivery. This is a campus pilot concept; local student demand still needs validation.
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    <button
                      onClick={() => document.getElementById('tonights-deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-0.5 hover:bg-orange-400"
                    >
                      Explore tonight’s deals <span aria-hidden="true">→</span>
                    </button>
                    <span className="text-[11px] font-medium text-zinc-400">Freshly prepared · Carefully timed · Great value</span>
                    <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-bold text-emerald-200">Campus Saver · {campusRescuePoints} pts <span className="font-medium opacity-70">(demo)</span></span>
                  </div>
                </div>
                <FoodHero3D />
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

              <section aria-labelledby="campus-moments-title" className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-3 flex items-end justify-between gap-3">
                  <div>
                    <h2 id="campus-moments-title" className="text-sm font-extrabold text-white">Campus meal moments to test</h2>
                    <p className="mt-1 text-[11px] text-zinc-400">Quick filters for common student occasions; they are pilot hypotheses, not research findings.</p>
                  </div>
                  <span className="hidden rounded-full border border-white/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-wide text-zinc-500 sm:inline">Pilot concept</span>
                </div>
                <button onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSortBy('priceLow'); document.getElementById('tonights-deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="campus-moment-card rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-orange-400/40">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-orange-400">01 · Between classes</span>
                  <span className="mt-1 block text-sm font-bold text-white">Find a lower priced deal</span>
                  <span className="mt-1 block text-[11px] text-zinc-400">Sort available meals by price.</span>
                </button>
                <button onClick={() => { setSelectedCategory('Snacks'); setSearchQuery(''); setSortBy('endingSoon'); document.getElementById('tonights-deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="campus-moment-card rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-400/40">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-emerald-400">02 · Late study</span>
                  <span className="mt-1 block text-sm font-bold text-white">See snack deals first</span>
                  <span className="mt-1 block text-[11px] text-zinc-400">Show snacks before their cutoff.</span>
                </button>
                <button onClick={() => { setSelectedCategory('All'); setSearchQuery(''); setSortBy('discount'); document.getElementById('tonights-deals')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="campus-moment-card rounded-2xl border border-white/10 bg-zinc-900/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-orange-400/40">
                  <span className="text-[10px] font-extrabold uppercase tracking-wide text-orange-400">03 · Club meetup</span>
                  <span className="mt-1 block text-sm font-bold text-white">Compare group-friendly value</span>
                  <span className="mt-1 block text-[11px] text-zinc-400">Sort deals by discount for a shared plan.</span>
                </button>
              </section>

              {/* Search, Category Filter & Sort */}
              <div id="tonights-deals" className="scroll-mt-24 flex flex-col md:flex-row md:items-center justify-between gap-3">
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
                  <article key={c.id} className="food-deal-card bg-zinc-900/80 border border-white/10 rounded-3xl overflow-hidden flex flex-col hover:border-orange-500/40 transition-all">
                    <div className="food-card-media relative h-48 overflow-hidden bg-zinc-800">
                      <img src={c.image || '/food-fallback.svg'} alt={c.title} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/food-fallback.svg'; }} className="food-card-image w-full h-full object-cover" />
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

              <section className="grid gap-3 rounded-3xl border border-white/10 bg-zinc-900/45 p-4 sm:grid-cols-3 sm:p-5" aria-label="How Last Night Discount works">
                {[
                  ['01', 'Pick a fresh deal', 'See what local kitchens have ready tonight.'],
                  ['02', 'Choose pickup or delivery', 'Checkout with a saved address and your preferred demo payment option.'],
                  ['03', 'Enjoy more for less', 'Follow your order and see your savings add up.']
                ].map(([step, title, description]) => (
                  <div key={step} className={`how-step-card how-step-card-${step} flex gap-3 rounded-2xl p-2 sm:block sm:p-3`}>
                    <span className="how-step-object" aria-hidden="true" />
                    <div className="relative z-10 flex items-start gap-3 sm:block">
                      <span className="how-step-number grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-extrabold">{step}</span>
                      <div className="sm:mt-3">
                        <h2 className="text-xs font-extrabold text-white">{title}</h2>
                        <p className="mt-1 text-[11px] leading-relaxed text-zinc-400">{description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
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
                onClick={() => setAdminTab('ai')}
                className="px-4 py-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-200 text-xs font-extrabold flex items-center gap-1.5"
              >
                <Icon name="sparkles" className="w-4 h-4" /> AI Intelligence
              </button>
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
              { id: 'ai', label: 'AI Intelligence', icon: 'sparkles' },
              { id: 'launch', label: 'Campus Launch', icon: 'sparkles' },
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
                      <img src={c.image || '/food-fallback.svg'} alt={c.title} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/food-fallback.svg'; }} className="w-20 h-20 rounded-xl object-cover shrink-0" />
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
            <>
            <section className="mb-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" aria-label="AI intelligence summary">
              {[
                { label: 'Items needing a look', value: state.inventory.filter((item) => getRemaining(item) > 0 && item.status === 'At Risk').length, note: 'Marked at risk in inventory', tone: 'text-orange-300' },
                { label: 'Remaining stock', value: `${analytics.totalRemaining} units`, note: 'Current unsold quantity', tone: 'text-white' },
                { label: 'Potential exposure', value: `${state.inventory.reduce((sum, item) => sum + getRemaining(item) * (item.weightKgPerUnit || 0), 0).toFixed(2)} kg`, note: 'Maximum remaining-stock weight', tone: 'text-emerald-300' },
                { label: 'Pending suggestions', value: aiSuggestions.filter((item) => item.status === 'pending').length, note: 'Waiting for admin review', tone: 'text-amber-200' }
              ].map((metric) => <div key={metric.label} className="rounded-2xl border border-white/10 bg-zinc-900/70 p-4"><div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{metric.label}</div><div className={`mt-2 text-2xl font-extrabold ${metric.tone}`}>{metric.value}</div><div className="mt-1 text-[10px] text-zinc-500">{metric.note}</div></div>)}
            </section>
            {backendToken && aiSuggestions.some((item) => item.status === 'pending') && <section className="mb-4 rounded-2xl border border-white/10 bg-zinc-900/70 p-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-xs font-extrabold text-white">Pending offer review</h3><span className="text-[10px] text-zinc-500">Only approved offers appear in the marketplace</span></div><div className="flex gap-2 overflow-x-auto">{aiSuggestions.filter((item) => item.status === 'pending').slice(0, 5).map((item) => <div key={item.id} className="min-w-52 rounded-xl border border-white/10 bg-zinc-950/60 p-3"><div className="flex items-center justify-between gap-2"><span className="text-[10px] font-bold capitalize text-zinc-200">{item.kind} suggestion</span><span className="text-[9px] font-bold uppercase text-amber-300">pending</span></div><div className="mt-2 line-clamp-2 text-[10px] text-zinc-400">{item.proposal?.title || item.proposal?.dishName || item.proposal?.items?.map((part) => part.dish || part.dishName).join(' + ') || 'Review offer details in chat'}</div></div>)}</div></section>}
            <div className="mb-4 rounded-2xl border border-white/10 bg-zinc-900/50 p-4"><div className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-zinc-500">Recent AI activity</div>{aiActivity.length ? <div className="flex flex-wrap gap-2">{aiActivity.slice(0, 5).map((event) => <span key={event.id} className="rounded-full border border-white/10 bg-zinc-950/60 px-3 py-1.5 text-[9px] text-zinc-400">{event.kind.replaceAll('_', ' ')} · {event.provider}</span>)}</div> : <div className="text-[10px] text-zinc-500">No server activity yet. Read-only demo queries do not create account activity records.</div>}</div>
            <div className="bg-zinc-900 border border-white/10 rounded-3xl overflow-hidden flex flex-col min-h-[600px]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-zinc-950/50 p-4">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-400/15 text-emerald-300"><Icon name="sparkles" className="h-5 w-5" /></span>
                  <div><h2 className="text-sm font-extrabold text-white">Restaurant Intelligence</h2><p className="mt-1 text-[10px] text-zinc-400">Ask in this tab · stock and offer calculations · admin approval before publishing</p></div>
                  <span className={`rounded-full border px-2.5 py-1 text-[9px] font-bold ${backendToken ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-amber-500/30 bg-amber-500/10 text-amber-200'}`}>{aiProviderStatus}</span>
                </div>
                <button onClick={handleNewConversation} className="rounded-xl border border-white/10 bg-zinc-900 px-3 py-2 text-[10px] font-bold text-zinc-300 hover:bg-zinc-800">New conversation</button>
              </div>
              <div className="px-4 pt-3 flex flex-wrap gap-2">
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
                    {m.toolResults?.filter((result) => ['preview_combo_offer', 'generate_discount_offer'].includes(result.name) && !result.result?.error).map((result, index) => {
                      const offer = result.result;
                      return <div key={`${result.name}-${index}`} className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3 text-left">
                        <div className="text-[9px] font-extrabold uppercase tracking-wider text-emerald-300">Offer preview · needs approval</div>
                        <div className="mt-1 font-bold text-white">{offer.kind === 'combo' ? offer.items.map((item) => `${item.quantityPerCombo} × ${item.dish}`).join(' + ') : offer.dish}</div>
                        <div className="mt-1 text-[10px] text-zinc-300">{offer.discountPercent}% off · ₹{offer.discountedPrice} (was ₹{offer.originalPrice}) · max {offer.maxQuantity ?? offer.availableQuantity} offers</div>
                        <div className="mt-1 text-[9px] text-zinc-400">Estimated revenue at full sell-through: ₹{offer.estimatedRevenueAtFullSellThrough}. Profitability is unknown without food cost data.</div>
                      </div>;
                    })}
                    {m.toolResults?.filter((result) => result.name === 'save_ai_suggestion' && result.result?.saved).map((result) => {
                      const suggestion = aiSuggestions.find((item) => item.id === result.result.suggestionId);
                      const suggestionStatus = suggestion?.status || 'pending';
                      return <div key={result.result.suggestionId} className="mt-3 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3">
                        <div className="text-[10px] font-bold text-amber-200">{suggestionStatus === 'pending' ? 'Saved for admin approval. It is not live yet.' : `Admin ${suggestionStatus} this suggestion.`}</div>
                        {backendToken && suggestionStatus === 'pending' && <div className="mt-2 flex gap-2"><button onClick={() => handleSuggestionDecision(result.result.suggestionId, 'approve')} className="rounded-lg bg-emerald-400 px-3 py-1.5 text-[10px] font-extrabold text-zinc-950">Approve & publish</button><button onClick={() => handleSuggestionDecision(result.result.suggestionId, 'reject')} className="rounded-lg border border-white/10 px-3 py-1.5 text-[10px] font-bold text-zinc-300">Reject</button></div>}
                      </div>;
                    })}
                  </div>
                ))}
                {aiLoading && <div className="flex items-center gap-2 text-[11px] text-zinc-400"><span className="flex gap-1"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"/><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 [animation-delay:150ms]"/><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400 [animation-delay:300ms]"/></span>Checking current restaurant data…</div>}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleChatSubmit} className="p-3 border-t border-white/10 flex gap-2 bg-zinc-950/60">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={backendToken ? 'Ask about inventory, sales, waste, or offers…' : 'Ask about current demo inventory, discounts, or waste exposure…'}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button type="submit" disabled={aiLoading} className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold text-xs">
                  <Icon name="send" className="w-4 h-4" />
                </button>
              </form>
            </div>
            </>
          )}

          {adminTab === 'launch' && (
            <section className="space-y-5">
              <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-950/50 via-zinc-900 to-orange-950/30 p-5 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-300">New cloud kitchen · cold start</div>
                    <h2 className="mt-2 text-xl font-extrabold text-white sm:text-2xl">Seed supply, find first buyers, grow on proof</h2>
                    <p className="mt-2 max-w-2xl text-xs leading-relaxed text-zinc-300">Begin in one catchment with a dependable menu. Use permitted kitchen and campus channels to reach first buyers, then expand only when fulfilment and contribution are clear.</p>
                  </div>
                  <div className="min-w-40 rounded-2xl border border-white/10 bg-black/20 p-3">
                    <div className="flex items-center justify-between text-[10px] font-bold text-zinc-300"><span>Launch checklist</span><span>{launchReadyCount}/{launchChecklistItems.length}</span></div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800" role="progressbar" aria-label="Launch checklist progress" aria-valuemin="0" aria-valuemax={launchChecklistItems.length} aria-valuenow={launchReadyCount}>
                      <div className="h-full rounded-full bg-emerald-400 transition-all" style={{ width: `${(launchReadyCount / launchChecklistItems.length) * 100}%` }} />
                    </div>
                    <div className="mt-1 text-[9px] text-zinc-500">Checklist only · not launch validation</div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
                <div className="rounded-3xl border border-white/10 bg-zinc-900/80 p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-extrabold text-white">Owner launch checklist</h3>
                      <p className="mt-1 text-[11px] text-zinc-400">Progress saves in this browser.</p>
                    </div>
                    <button onClick={() => setLaunchChecklist({})} className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] font-bold text-zinc-400 hover:text-white">Clear checks</button>
                  </div>
                  <div className="space-y-2">
                    {launchChecklistItems.map((item, index) => (
                      <label key={item.id} className={`flex cursor-pointer gap-3 rounded-2xl border p-3 transition ${launchChecklist[item.id] ? 'border-emerald-500/25 bg-emerald-500/5' : 'border-white/10 bg-zinc-950/35 hover:border-white/20'}`}>
                        <input type="checkbox" checked={Boolean(launchChecklist[item.id])} onChange={(event) => setLaunchChecklist((prev) => ({ ...prev, [item.id]: event.target.checked }))} className="mt-1 h-4 w-4 accent-emerald-500" />
                        <span className="min-w-0"><span className="block text-xs font-bold text-zinc-100">{String(index + 1).padStart(2, '0')} · {item.title}</span><span className="mt-1 block text-[10px] leading-relaxed text-zinc-400">{item.detail}</span></span>
                      </label>
                    ))}
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button onClick={() => setAdminTab('inventory')} className="rounded-xl bg-emerald-500 px-3 py-2 text-[10px] font-extrabold text-zinc-950 hover:bg-emerald-400">Set up inventory</button>
                    <button onClick={() => setAdminTab('approvals')} className="rounded-xl border border-white/10 px-3 py-2 text-[10px] font-bold text-zinc-200 hover:bg-white/5">Review first offers</button>
                    <button onClick={() => setAdminTab('analytics')} className="rounded-xl border border-white/10 px-3 py-2 text-[10px] font-bold text-zinc-200 hover:bg-white/5">Open metrics</button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-3xl border border-white/10 bg-zinc-900/80 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div><h3 className="font-extrabold text-white">Owner-entered pilot costs</h3><p className="mt-1 text-[10px] text-zinc-400">Enter local estimates in ₹; these are not prefilled assumptions.</p></div>
                      <div className="text-right"><div className="text-[9px] font-bold uppercase text-zinc-500">Estimate</div><div className="text-lg font-extrabold text-orange-300">₹{launchCostTotal.toLocaleString('en-IN')}</div></div>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2">
                      {[
                        ['onboarding', 'Kitchen onboarding'], ['incentives', 'First-order incentives'],
                        ['fulfilment', 'Packaging + fulfilment'], ['integration', 'Integration + support'],
                      ].map(([key, label]) => (
                        <label key={key} className="text-[10px] font-semibold text-zinc-400">{label}
                          <span className="mt-1 flex items-center rounded-xl border border-white/10 bg-zinc-950 px-2.5 text-xs text-zinc-200"><span>₹</span><input type="number" min="0" step="1" value={launchCosts[key] ?? ''} onChange={(event) => setLaunchCosts((prev) => ({ ...prev, [key]: event.target.value }))} aria-label={label} placeholder="0" className="w-full bg-transparent px-1.5 py-2 text-xs text-white outline-none" /></span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-3xl border border-white/10 bg-zinc-900/80 p-5">
                    <h3 className="font-extrabold text-white">Pilot measures + risks</h3>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-zinc-950/60 p-3"><div className="text-[9px] font-bold uppercase text-emerald-300">Measure</div><div className="mt-1 text-[10px] text-zinc-300">Fill rate · contribution/order · reorders</div></div>
                      <div className="rounded-xl bg-zinc-950/60 p-3"><div className="text-[9px] font-bold uppercase text-orange-300">Risk</div><div className="mt-1 text-[10px] text-zinc-300">Variable stock · missed handoff · weak margin</div></div>
                    </div>
                    <p className="mt-3 text-[10px] leading-relaxed text-zinc-500">Mitigate with a small menu, verified stock/cutoff, clear pickup rules and cost capture. Current demo counters are simulated; no pilot baseline is available.</p>
                    <div className="mt-4 rounded-2xl border border-orange-500/20 bg-gradient-to-br from-orange-500/[0.08] to-zinc-950/50 p-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div><div className="flex items-center gap-2"><h4 className="text-xs font-extrabold text-white">Swiggy Food MCP</h4><span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold ${swiggyMcp.connected ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/10 text-amber-200'}`}>{swiggyMcp.loading ? 'Checking…' : swiggyMcp.connected ? 'Connected' : 'Not connected'}</span></div><p className="mt-1 max-w-lg text-[10px] leading-relaxed text-zinc-400">OAuth 2.1 + PKCE · Swiggy sign-in opens in a separate window · tokens stay server-side in memory.</p></div>
                        {backendToken ? <button disabled={swiggyMcp.loading} onClick={async () => { try { const response = await fetch('/api/mcp/swiggy/connect', { method: 'POST', headers: { authorization: `Bearer ${backendToken}` } }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || 'Could not start Swiggy sign-in.'); window.open(payload.authorizationUrl, 'swiggy-mcp-auth', 'popup,width=520,height=760'); } catch (error) { setSwiggyMcp((previous) => ({ ...previous, message: error.message })); } }} className="rounded-xl bg-orange-500 px-3 py-2 text-[10px] font-extrabold text-zinc-950 hover:bg-orange-400 disabled:opacity-50">{swiggyMcp.connected ? 'Reconnect Swiggy' : 'Connect Swiggy'}</button> : <span className="text-[10px] text-amber-200">Sign in with server admin first</span>}
                      </div>
                      <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">{swiggyMcp.message || 'Live MCP connection ready.'} Tool access depends on your Swiggy account. This app only offers restaurant and menu search here; it will not place orders or payments.</p>
                      {swiggyMcp.connected && <>
                        <div className="mt-3 flex flex-wrap gap-1.5">{swiggyMcp.tools.map((tool) => <span key={tool.name} title={tool.description} className="rounded-lg border border-white/10 bg-black/20 px-2 py-1 text-[9px] font-mono text-zinc-300">{tool.name}</span>)}</div>
                        <form className="mt-3 flex flex-col gap-2 sm:flex-row" onSubmit={async (event) => { event.preventDefault(); setSwiggySearchBusy(true); setSwiggySearchResult(null); try { const response = await fetch('/api/mcp/swiggy/search', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${backendToken}` }, body: JSON.stringify({ tool: swiggySearchTool, query: swiggyQuery }) }); const payload = await response.json(); if (!response.ok) throw new Error(payload.error || 'Swiggy search failed.'); setSwiggySearchResult(payload.result); } catch (error) { setSwiggySearchResult({ error: error.message }); } finally { setSwiggySearchBusy(false); } }}>
                          <select value={swiggySearchTool} onChange={(event) => setSwiggySearchTool(event.target.value)} className="rounded-xl border border-white/10 bg-zinc-950 px-3 py-2 text-[10px] text-zinc-200"><option value="search_restaurants">Find restaurants</option><option value="search_menu">Search food menu</option></select>
                          <input value={swiggyQuery} onChange={(event) => setSwiggyQuery(event.target.value)} required maxLength={120} placeholder="Try dosa near Noida…" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-zinc-950 px-3 py-2 text-[10px] text-white placeholder-zinc-500" />
                          <button disabled={swiggySearchBusy} className="rounded-xl border border-orange-400/30 px-3 py-2 text-[10px] font-bold text-orange-200 disabled:opacity-50">{swiggySearchBusy ? 'Searching…' : 'Search live'}</button>
                        </form>
                        {swiggySearchResult && <pre className="mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-zinc-950 p-3 text-[9px] leading-relaxed text-zinc-300">{JSON.stringify(swiggySearchResult, null, 2)}</pre>}
                      </>}
                    </div>
                  </div>
                </div>
              </div>
            </section>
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
        <div className="food-detail-backdrop fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedComboModal(null)}>
          <div className="food-detail-modal w-full max-w-md bg-zinc-900 border border-white/15 rounded-3xl overflow-hidden shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="food-detail-title" onClick={(event) => event.stopPropagation()}>
            <div
              className="food-detail-stage relative h-52"
              onPointerMove={(event) => {
                if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
                const box = event.currentTarget.getBoundingClientRect();
                event.currentTarget.style.setProperty('--detail-tilt-x', `${(((event.clientX - box.left) / box.width) - 0.5) * 7}deg`);
                event.currentTarget.style.setProperty('--detail-tilt-y', `${(((event.clientY - box.top) / box.height) - 0.5) * -5}deg`);
              }}
              onPointerLeave={(event) => {
                event.currentTarget.style.setProperty('--detail-tilt-x', '0deg');
                event.currentTarget.style.setProperty('--detail-tilt-y', '0deg');
              }}
              onPointerCancel={(event) => {
                event.currentTarget.style.setProperty('--detail-tilt-x', '0deg');
                event.currentTarget.style.setProperty('--detail-tilt-y', '0deg');
              }}
            >
              <span className="food-detail-glow" aria-hidden="true" />
              <img src={selectedComboModal.image || '/food-fallback.svg'} alt={selectedComboModal.title} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/food-fallback.svg'; }} className="food-detail-image w-full h-full object-cover" />
              <button
                onClick={() => setSelectedComboModal(null)}
                aria-label="Close dish details"
                className="absolute top-3 right-3 z-10 p-2 rounded-full bg-zinc-950/80 text-white transition hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
              >
                <Icon name="x" className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="text-[10px] font-bold uppercase text-orange-400">{selectedComboModal.category}</div>
                <h3 id="food-detail-title" className="text-xl font-bold text-white">{selectedComboModal.title}</h3>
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

      <footer className="border-t border-white/10 bg-zinc-950/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-emerald-500 text-zinc-950"><Icon name="leaf" className="h-4 w-4" /></span>
            <div><div className="font-extrabold text-white">Last Night Discount</div><div className="mt-0.5 text-[10px] text-zinc-500">Good food deserves a second chance.</div></div>
          </div>
          <div className="text-[10px] leading-relaxed text-zinc-500 sm:text-right">A food rescue marketplace demo · Prices and payments are simulated<br className="hidden sm:block" /> © {new Date().getFullYear()} Last Night Discount</div>
        </div>
      </footer>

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
            {(() => {
              const activeStage = getTrackingStage(activeTrackingOrder);
              const nextStatuses = ['Order Placed', 'Preparing', 'Ready for Pickup / Out for Delivery', 'Delivered'];
              const isComplete = activeStage >= trackingStages.length - 1;
              const isCancelled = activeStage < 0;
              return <>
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
              {trackingStages.map((st, idx) => (
                <div key={st} className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                      idx <= activeStage ? 'bg-emerald-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500'
                    }`}
                  >
                    {idx <= activeStage ? '✓' : idx + 1}
                  </div>
                  <div className={`text-xs font-bold ${idx <= activeStage ? 'text-white' : 'text-zinc-500'}`}>
                    {st}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                disabled={isComplete || isCancelled}
                onClick={() => handleAdminUpdateOrderStatus(activeTrackingOrder.id, nextStatuses[activeStage + 1])}
                className="px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:bg-emerald-600 disabled:cursor-not-allowed text-zinc-950 text-xs font-extrabold"
              >
                {isComplete ? 'Order Delivered · Payment Complete ✓' : isCancelled ? 'Order Cancelled' : `Next · ${trackingStages[activeStage + 1]}`}
              </button>
            </div>
              </>;
            })()}
          </div>
        </div>
      )}

      {/* AUTH MODAL (LOGIN / SIGN UP) */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="reset-demo-title">
          <div className="w-full max-w-md rounded-3xl border border-white/15 bg-zinc-900 p-6 shadow-2xl">
            <h2 id="reset-demo-title" className="text-lg font-extrabold text-white">Reset demo data?</h2>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">This restores starter inventory and clears demo orders, payments, AI offers, suggestions, conversations, and activity.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button disabled={resettingDemo} onClick={() => setResetConfirmOpen(false)} className="rounded-xl border border-white/10 px-4 py-2.5 text-xs font-bold text-zinc-300 hover:bg-white/5 disabled:opacity-50">Cancel</button>
              <button disabled={resettingDemo} onClick={handleResetDemo} className="rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-zinc-950 hover:bg-orange-400 disabled:opacity-50">{resettingDemo ? 'Resetting…' : 'Reset demo'}</button>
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
