import seedFoods from '../data/seedFoods.json';
import seedCategories from '../data/seedCategories.json';
import seedSettings from '../data/seedSettings.json';
import { DELIVERY_FEE } from '../utils/constants';

const FOODS = Array.isArray(seedFoods) ? seedFoods : [];
const CATEGORIES = Array.isArray(seedCategories) ? seedCategories : [];
const SETTINGS = seedSettings && typeof seedSettings === 'object' ? seedSettings : {};

const ORDERS_KEY = 'sahan_offline_orders';
const MESSAGES_KEY = 'sahan_offline_messages';

const nowISO = () => new Date().toISOString();

const readList = (key) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeList = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage may be unavailable (private mode / quota) */
  }
};

const ok = (data, extra = {}) => ({ data: { success: true, data, ...extra } });

const fail = (message, status = 400) => {
  const error = new Error(message);
  error.response = { status, data: { success: false, message } };
  return error;
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const normalizePhone = (phone) => String(phone || '').replace(/[^\d+]/g, '');

const pad = (value) => String(value).padStart(2, '0');

const makeOrderNumber = () => {
  const now = new Date();
  const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const random = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  return `SHN-${datePart}-${random}`;
};

const findFood = (id) => FOODS.find((food) => food.id === id || food.slug === id);

export const listFoods = (query = {}) => {
  const params = query || {};
  const page = Number(params.page) || 1;
  const limit = Math.min(Number(params.limit) || 60, 100);
  const search = String(params.search || '').trim().toLowerCase();

  let items = FOODS.slice();

  if (params.category) {
    items = items.filter(
      (food) => food.categoryId === params.category || food.category?.slug === params.category
    );
  }
  if (search) {
    items = items.filter(
      (food) =>
        String(food.name || '').toLowerCase().includes(search) ||
        String(food.description || '').toLowerCase().includes(search)
    );
  }
  if (params.featured === 'true') items = items.filter((food) => food.featured === true);
  if (params.available === 'true') items = items.filter((food) => food.available === true);
  if (params.available === 'false') items = items.filter((food) => food.available === false);

  switch (params.sort) {
    case 'price_asc':
      items.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      items.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      items.sort((a, b) => String(a.name).localeCompare(String(b.name)));
      break;
    default:
      items.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);

  return Promise.resolve({
    data: {
      success: true,
      data: clone(paged),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
};

export const getFood = (id) => {
  const food = findFood(id);
  if (!food) return Promise.reject(fail('Food item not found', 404));
  return Promise.resolve(ok(clone(food)));
};

export const listCategories = () => Promise.resolve(ok(clone(CATEGORIES)));

export const getSettings = () => Promise.resolve(ok(clone(SETTINGS)));

export const createOrder = (payload = {}) => {
  const requested = Array.isArray(payload.items) ? payload.items : [];
  if (!requested.length) return Promise.reject(fail('Your cart is empty', 400));

  const quantityByFood = new Map();
  for (const item of requested) {
    const qty = Number(item.quantity) || 0;
    if (!item.foodId || qty < 1) return Promise.reject(fail('Invalid cart item', 400));
    quantityByFood.set(item.foodId, (quantityByFood.get(item.foodId) || 0) + qty);
  }

  const items = [];
  let subtotal = 0;

  for (const [foodId, quantity] of quantityByFood.entries()) {
    const food = FOODS.find((entry) => entry.id === foodId);
    if (!food) return Promise.reject(fail('One or more food items in your cart no longer exist', 400));
    if (food.available === false) {
      return Promise.reject(fail(`"${food.name}" is currently unavailable`, 409));
    }
    const price = Number(food.price) || 0;
    const lineTotal = Number((price * quantity).toFixed(2));
    subtotal += lineTotal;
    items.push({
      id: `${food.id}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      foodId: food.id,
      name: food.name,
      price,
      quantity,
      lineTotal,
      food: { id: food.id, name: food.name, imageUrl: food.imageUrl, slug: food.slug },
    });
  }

  subtotal = Number(subtotal.toFixed(2));
  const deliveryFee = payload.orderType === 'DELIVERY' ? DELIVERY_FEE : 0;
  const total = Number((subtotal + deliveryFee).toFixed(2));

  const order = {
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    orderNumber: makeOrderNumber(),
    customerId: null,
    customerName: payload.customerName || '',
    customerPhone: payload.customerPhone || '',
    customerEmail: payload.customerEmail || null,
    deliveryAddress: payload.deliveryAddress || null,
    notes: payload.notes || null,
    orderType: payload.orderType === 'PICKUP' ? 'PICKUP' : 'DELIVERY',
    paymentMethod:
      payload.paymentMethod ||
      (payload.orderType === 'DELIVERY' ? 'CASH_ON_DELIVERY' : 'PAY_AT_PICKUP'),
    status: 'PENDING',
    subtotal,
    deliveryFee,
    total,
    items,
    createdAt: nowISO(),
    updatedAt: nowISO(),
  };

  const orders = readList(ORDERS_KEY);
  orders.unshift(order);
  writeList(ORDERS_KEY, orders);

  return Promise.resolve(ok(clone(order), { message: 'Order placed successfully' }));
};

export const trackOrder = (params = {}) => {
  const orderNumber = String(params.orderNumber || '').trim();
  const phone = normalizePhone(params.phone);
  if (!orderNumber || !phone) {
    return Promise.reject(fail('Please provide your order number and phone number', 400));
  }
  const orders = readList(ORDERS_KEY);
  const order = orders.find((entry) => entry.orderNumber === orderNumber);
  if (!order) return Promise.reject(fail('No order found with that order number', 404));
  if (normalizePhone(order.customerPhone) !== phone) {
    return Promise.reject(fail('Order number and phone number do not match', 404));
  }
  return Promise.resolve(ok(clone(order)));
};

export const getOrder = (id) => {
  const orders = readList(ORDERS_KEY);
  const order = orders.find((entry) => entry.id === id);
  if (!order) return Promise.reject(fail('Order not found', 404));
  return Promise.resolve(ok(clone(order)));
};

export const listOrders = (query = {}) => {
  const params = query || {};
  const page = Number(params.page) || 1;
  const limit = Math.min(Number(params.limit) || 20, 100);
  const search = String(params.search || '').trim().toLowerCase();

  let items = readList(ORDERS_KEY);
  if (params.status) items = items.filter((order) => order.status === params.status);
  if (search) {
    items = items.filter(
      (order) =>
        String(order.orderNumber || '').toLowerCase().includes(search) ||
        String(order.customerName || '').toLowerCase().includes(search) ||
        String(order.customerPhone || '').toLowerCase().includes(search)
    );
  }

  const total = items.length;
  const start = (page - 1) * limit;
  const paged = items.slice(start, start + limit);

  return Promise.resolve({
    data: {
      success: true,
      data: clone(paged),
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    },
  });
};

export const myOrders = () => Promise.resolve(ok(clone(readList(ORDERS_KEY))));

export const cancelOrder = (id) => {
  const orders = readList(ORDERS_KEY);
  const index = orders.findIndex((entry) => entry.id === id);
  if (index === -1) return Promise.reject(fail('Order not found', 404));
  orders[index] = { ...orders[index], status: 'CANCELLED', updatedAt: nowISO() };
  writeList(ORDERS_KEY, orders);
  return Promise.resolve(ok(clone(orders[index]), { message: 'Order cancelled' }));
};

export const submitContact = (payload = {}) => {
  if (!String(payload.name || '').trim() || !String(payload.email || '').trim()) {
    return Promise.reject(fail('Please provide your name and email', 400));
  }
  const messages = readList(MESSAGES_KEY);
  const message = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    ...payload,
    read: false,
    createdAt: nowISO(),
  };
  messages.unshift(message);
  writeList(MESSAGES_KEY, messages);
  return Promise.resolve({
    data: {
      success: true,
      message: 'Thank you for reaching out. We will get back to you shortly.',
      data: { id: message.id },
    },
  });
};
