const request = require('supertest');
const app = require('../src/app');
const orderStore = require('../src/models/orderStore');

const validCustomer = { name: 'Ravi Kiran', address: '123 MG Road, Bengaluru', phone: '9876543210' };

function orderPayload(overrides = {}) {
  return {
    items: [{ itemId: 'item-1', quantity: 2 }],
    customer: validCustomer,
    ...overrides,
  };
}

beforeEach(() => {
  orderStore._clearAll();
});

describe('POST /api/orders', () => {
  it('creates an order with valid data and returns 201', async () => {
    const res = await request(app).post('/api/orders').send(orderPayload());

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.status).toBe('Order Received');
    expect(res.body.items[0]).toMatchObject({ itemId: 'item-1', quantity: 2 });
    // Price should come from the server-side menu, not be trusted from the client.
    expect(res.body.totalAmount).toBeGreaterThan(0);
  });

  it('rejects an order with no items', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [] }));

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('rejects an order with an invalid menu item id', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ itemId: 'does-not-exist', quantity: 1 }] }));

    expect(res.status).toBe(400);
    expect(res.body.details.some((d) => d.includes('does not exist'))).toBe(true);
  });

  it('rejects an order with a non-positive quantity', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ itemId: 'item-1', quantity: 0 }] }));

    expect(res.status).toBe(400);
  });

  it('rejects an order missing customer details', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(orderPayload({ customer: { name: 'Ravi' } })); // missing address/phone

    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  it('rejects an order with an invalid phone number', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(orderPayload({ customer: { ...validCustomer, phone: 'abc' } }));

    expect(res.status).toBe(400);
  });
});

describe('GET /api/orders/:id', () => {
  it('returns the order when it exists', async () => {
    const createRes = await request(app).post('/api/orders').send(orderPayload());
    const res = await request(app).get(`/api/orders/${createRes.body.id}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(createRes.body.id);
  });

  it('returns 404 for a non-existent order', async () => {
    const res = await request(app).get('/api/orders/does-not-exist');
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/orders/:id/status', () => {
  it('updates the status of an existing order', async () => {
    const createRes = await request(app).post('/api/orders').send(orderPayload());
    const res = await request(app)
      .patch(`/api/orders/${createRes.body.id}/status`)
      .send({ status: 'Preparing' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Preparing');
  });

  it('rejects an invalid status value', async () => {
    const createRes = await request(app).post('/api/orders').send(orderPayload());
    const res = await request(app)
      .patch(`/api/orders/${createRes.body.id}/status`)
      .send({ status: 'Teleporting' });

    expect(res.status).toBe(400);
  });

  it('returns 404 when updating a non-existent order', async () => {
    const res = await request(app)
      .patch('/api/orders/does-not-exist/status')
      .send({ status: 'Preparing' });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/orders', () => {
  it('returns all created orders', async () => {
    await request(app).post('/api/orders').send(orderPayload());
    await request(app).post('/api/orders').send(orderPayload());

    const res = await request(app).get('/api/orders');
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });
});
