const menuItems = require('../data/menuData');

function getMenu(req, res) {
  res.status(200).json(menuItems);
}

module.exports = { getMenu };
