const orderStore = require('../models/orderStore');

function createOrder(req, res) {
  const { items, customer } = req.body;
  const order = orderStore.createOrder({ items, customer });
  res.status(201).json(order);
}

function getOrder(req, res) {
  const order = orderStore.getOrder(req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.status(200).json(order);
}

function getAllOrders(req, res) {
  res.status(200).json(orderStore.getAllOrders());
}

function updateOrderStatus(req, res) {
  const { status } = req.body;
  const order = orderStore.updateOrderStatus(req.params.id, status);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.status(200).json(order);
}

module.exports = { createOrder, getOrder, getAllOrders, updateOrderStatus };
