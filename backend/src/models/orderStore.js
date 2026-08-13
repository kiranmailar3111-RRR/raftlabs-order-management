const { randomUUID } = require('crypto');

// In-memory store. Key = orderId, Value = order object.
const orders = new Map();

// The lifecycle an order moves through automatically after creation.
// Real delivery systems would drive this from courier/kitchen events;
// here we simulate it with timers so the frontend can poll and see
// the status change over time, as the assignment requests.
const STATUS_FLOW = ['Order Received', 'Preparing', 'Out for Delivery', 'Delivered'];
const STATUS_INTERVAL_MS = 8000; // move to next status every 8s

function scheduleNextStatus(orderId, currentIndex) {
  if (currentIndex >= STATUS_FLOW.length - 1) return;

  setTimeout(() => {
    const order = orders.get(orderId);
    if (!order) return; // order may have been deleted/expired

    const nextIndex = currentIndex + 1;
    order.status = STATUS_FLOW[nextIndex];
    order.updatedAt = new Date().toISOString();
    orders.set(orderId, order);

    scheduleNextStatus(orderId, nextIndex);
  }, STATUS_INTERVAL_MS);
}

function createOrder({ items, customer }) {
  const id = randomUUID();
  const now = new Date().toISOString();

  const order = {
    id,
    items, // [{ itemId, name, price, quantity }]
    customer, // { name, address, phone }
    status: STATUS_FLOW[0],
    totalAmount: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    createdAt: now,
    updatedAt: now,
  };

  orders.set(id, order);
  scheduleNextStatus(id, 0);

  return order;
}

function getOrder(id) {
  return orders.get(id) || null;
}

function getAllOrders() {
  return Array.from(orders.values());
}

function updateOrderStatus(id, status) {
  const order = orders.get(id);
  if (!order) return null;

  if (!STATUS_FLOW.includes(status)) {
    throw new Error('INVALID_STATUS');
  }

  order.status = status;
  order.updatedAt = new Date().toISOString();
  orders.set(id, order);
  return order;
}

function deleteOrder(id) {
  return orders.delete(id);
}

// Exposed for tests so we can reset state between test cases.
function _clearAll() {
  orders.clear();
}

module.exports = {
  STATUS_FLOW,
  createOrder,
  getOrder,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  _clearAll,
};
