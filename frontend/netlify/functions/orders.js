import { connectLambda, getStore } from '@netlify/blobs';
import foods from '../../src/data/seedFoods.json';

const DELIVERY_FEE = 5;
const STORE_NAME = 'sahan-orders';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'Content-Type': 'application/json', ...CORS },
  body: JSON.stringify(body),
});

const normalizePhone = (phone) => String(phone || '').replace(/\D/g, '');

const phonesMatch = (a, b) => {
  const left = normalizePhone(a);
  const right = normalizePhone(b);
  if (!left || !right) return false;
  if (left === right) return true;
  if (Math.min(left.length, right.length) >= 7) {
    return left.endsWith(right) || right.endsWith(left);
  }
  return false;
};

const pad = (value) => String(value).padStart(2, '0');

const makeOrderNumber = () => {
  const now = new Date();
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const random = String(Math.floor(Math.random() * 100000)).padStart(5, '0');
  return `SHN-${date}-${random}`;
};

const byId = new Map(foods.map((food) => [String(food.id), food]));

const buildOrder = (payload) => {
  const requested = Array.isArray(payload.items) ? payload.items : [];
  if (!requested.length) return { error: 'Your cart is empty' };

  const quantityByFood = new Map();
  for (const item of requested) {
    const qty = Number(item.quantity) || 0;
    if (!item.foodId || qty < 1) return { error: 'Invalid cart item' };
    quantityByFood.set(String(item.foodId), (quantityByFood.get(String(item.foodId)) || 0) + qty);
  }

  const items = [];
  let subtotal = 0;

  for (const [foodId, quantity] of quantityByFood.entries()) {
    const food = byId.get(foodId);
    if (!food) return { error: 'One or more food items in your cart no longer exist' };
    if (food.available === false) return { error: `"${food.name}" is currently unavailable` };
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
  const orderType = payload.orderType === 'PICKUP' ? 'PICKUP' : 'DELIVERY';
  const deliveryFee = orderType === 'DELIVERY' ? DELIVERY_FEE : 0;
  const total = Number((subtotal + deliveryFee).toFixed(2));
  const now = new Date().toISOString();

  return {
    order: {
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      customerId: null,
      customerName: payload.customerName || '',
      customerPhone: payload.customerPhone || '',
      customerEmail: payload.customerEmail || null,
      deliveryAddress: payload.deliveryAddress || null,
      notes: payload.notes || null,
      orderType,
      paymentMethod:
        payload.paymentMethod || (orderType === 'DELIVERY' ? 'CASH_ON_DELIVERY' : 'PAY_AT_PICKUP'),
      status: 'PENDING',
      subtotal,
      deliveryFee,
      total,
      items,
      createdAt: now,
      updatedAt: now,
    },
  };
};

export const handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS, body: '' };
  }

  try {
    // Legacy (Lambda-compatible) functions must hydrate the Blobs context from
    // the invocation event before creating a store.
    connectLambda(event);
    const store = getStore({ name: STORE_NAME });

    if (event.httpMethod === 'POST' || event.httpMethod === 'PUT') {
      let payload;
      try {
        payload = JSON.parse(event.body || '{}');
      } catch {
        return json(400, { success: false, message: 'Invalid request body' });
      }

      const { order, error } = buildOrder(payload);
      if (error) return json(400, { success: false, message: error });

      let orderNumber = makeOrderNumber();
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const existing = await store.get(orderNumber, { type: 'json' });
        if (!existing) break;
        orderNumber = makeOrderNumber();
      }

      const stored = { ...order, orderNumber };
      await store.setJSON(orderNumber, stored);

      return json(201, {
        success: true,
        message: 'Order placed successfully',
        data: stored,
      });
    }

    if (event.httpMethod === 'GET') {
      const query = event.queryStringParameters || {};
      const orderNumber = String(query.orderNumber || '').trim();
      const phone = String(query.phone || '').trim();

      if (!orderNumber || !normalizePhone(phone)) {
        return json(400, {
          success: false,
          message: 'Please provide your order number and phone number',
        });
      }

      let order = await store.get(orderNumber, { type: 'json' });
      // Blob reads are eventually consistent; retry briefly so an order can be
      // tracked right after it is placed (even from another device).
      for (let attempt = 0; !order && attempt < 3; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
        order = await store.get(orderNumber, { type: 'json' });
      }
      if (!order) {
        return json(404, { success: false, message: 'No order found with that order number' });
      }
      if (!phonesMatch(order.customerPhone, phone)) {
        return json(404, {
          success: false,
          message: 'Order number and phone number do not match',
        });
      }

      return json(200, { success: true, data: order });
    }

    return json(405, { success: false, message: 'Method not allowed' });
  } catch (error) {
    // Return a non-JSON 500 so the client falls back to its local store instead
    // of surfacing an internal error to the customer.
    return {
      statusCode: 500,
      headers: { 'Content-Type': 'text/plain', ...CORS },
      body: 'order service unavailable',
    };
  }
};
