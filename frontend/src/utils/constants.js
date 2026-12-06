export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
];

export const STATUS_META = {
  PENDING: { label: 'Pending', tone: 'bg-amber-100 text-amber-800 border-amber-200' },
  CONFIRMED: { label: 'Confirmed', tone: 'bg-sky-100 text-sky-800 border-sky-200' },
  PREPARING: { label: 'Preparing', tone: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  READY: { label: 'Ready', tone: 'bg-teal-100 text-teal-800 border-teal-200' },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    tone: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  DELIVERED: { label: 'Delivered', tone: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  CANCELLED: { label: 'Cancelled', tone: 'bg-red-100 text-red-800 border-red-200' },
};

export const STATUS_FLOW = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
];

export const ORDER_TYPE_META = {
  DELIVERY: { label: 'Delivery', icon: 'delivery' },
  PICKUP: { label: 'Pickup', icon: 'pickup' },
};

export const PAYMENT_META = {
  CASH_ON_DELIVERY: 'Cash on Delivery',
  PAY_AT_PICKUP: 'Pay at Pickup',
};

export const DELIVERY_FEE = 5;

export const CART_STORAGE_KEY = 'sahan_cart';
