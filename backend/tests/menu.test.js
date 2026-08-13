const request = require('supertest');
const app = require('../src/app');

describe('GET /api/menu', () => {
  it('returns 200 and a list of menu items', async () => {
    const res = await request(app).get('/api/menu');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('each menu item has the required fields', async () => {
    const res = await request(app).get('/api/menu');
    res.body.forEach((item) => {
      expect(item).toHaveProperty('id');
      expect(item).toHaveProperty('name');
      expect(item).toHaveProperty('description');
      expect(item).toHaveProperty('price');
      expect(item).toHaveProperty('image');
      expect(typeof item.price).toBe('number');
    });
  });
});
