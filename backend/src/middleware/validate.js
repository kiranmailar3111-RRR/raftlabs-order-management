const menuItems = require('../data/menuData');
const { STATUS_FLOW } = require('../models/orderStore');

const menuById = new Map(menuItems.map((item) => [item.id, item]));

function validateCreateOrder(req, res, next) {
  const { items, customer } = req.body || {};
  const errors = [];

  if (!Array.isArray(items) || items.length === 0) {
    errors.push('items must be a non-empty array');
  } else {
    items.forEach((entry, idx) => {
      if (!entry || typeof entry.itemId !== 'string') {
        errors.push(`items[${idx}].itemId is required`);
        return;
      }
      if (!menuById.has(entry.itemId)) {
        errors.push(`items[${idx}].itemId '${entry.itemId}' does not exist on the menu`);
      }
      if (
        typeof entry.quantity !== 'number' ||
        !Number.isInteger(entry.quantity) ||
        entry.quantity <= 0
      ) {
        errors.push(`items[${idx}].quantity must be a positive integer`);
      }
    });
  }

  if (!customer || typeof customer !== 'object') {
    errors.push('customer details are required');
  } else {
    if (!customer.name || typeof customer.name !== 'string' || !customer.name.trim()) {
      errors.push('customer.name is required');
    }
    if (!customer.address || typeof customer.address !== 'string' || !customer.address.trim()) {
      errors.push('customer.address is required');
    }
    if (!customer.phone || !/^\+?[0-9]{7,15}$/.test(customer.phone.trim())) {
      errors.push('customer.phone must be a valid phone number (7-15 digits)');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  // Enrich items with name/price from the menu so we don't trust client-sent prices.
  req.body.items = items.map((entry) => {
    const menuItem = menuById.get(entry.itemId);
    return {
      itemId: menuItem.id,
      name: menuItem.name,
      price: menuItem.price,
      quantity: entry.quantity,
    };
  });

  next();
}

function validateStatusUpdate(req, res, next) {
  const { status } = req.body || {};
  if (!status || !STATUS_FLOW.includes(status)) {
    return res.status(400).json({
      error: 'Validation failed',
      details: [`status must be one of: ${STATUS_FLOW.join(', ')}`],
    });
  }
  next();
}

module.exports = { validateCreateOrder, validateStatusUpdate };
