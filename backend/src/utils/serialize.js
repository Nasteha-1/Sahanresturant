export const num = (value) => {
  if (value === null || value === undefined) return value;
  const parsed = typeof value === 'number' ? value : Number(value.toString());
  return Number.isFinite(parsed) ? parsed : 0;
};

export const serializeFood = (food) => {
  if (!food) return food;
  return {
    ...food,
    price: num(food.price),
    category: food.category
      ? { ...food.category, _count: food.category._count }
      : food.category,
  };
};

export const serializeOrderItem = (item) => ({
  ...item,
  price: num(item.price),
  lineTotal: num(item.lineTotal),
});

export const serializeOrder = (order) => {
  if (!order) return order;
  return {
    ...order,
    subtotal: num(order.subtotal),
    deliveryFee: num(order.deliveryFee),
    total: num(order.total),
    items: order.items ? order.items.map(serializeOrderItem) : order.items,
  };
};

export const serializeSettings = (settings) => settings;
