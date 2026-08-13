const express = require('express');
const {
  createOrder,
  getOrder,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orders.controller');
const { validateCreateOrder, validateStatusUpdate } = require('../middleware/validate');

const router = express.Router();

router.post('/', validateCreateOrder, createOrder);
router.get('/', getAllOrders);
router.get('/:id', getOrder);
router.patch('/:id/status', validateStatusUpdate, updateOrderStatus);

module.exports = router;
