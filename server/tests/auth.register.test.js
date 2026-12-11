// server/tests/auth.register.test.js
const request = require('supertest');
const app = require('../app');

const validUser = { name: 'Vishal', email: 'vishal@example.com', password: 'Password123' };

describe('POST /api/auth/register', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user.email).toBe(validUser.email);
    expect(res.body.user.role).toBe('user');
  });

  it('never returns the password or its hash', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.body.user.password).toBeUndefined();
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('stores the email in lowercase', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'VISHAL@Example.com' });

    expect(res.body.user.email).toBe('vishal@example.com');
  });

  it('rejects a duplicate email with 409', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(409);
  });

  it.each([
    ['missing name', { ...validUser, name: '' }],
    ['missing email', { ...validUser, email: undefined }],
    ['invalid email', { ...validUser, email: 'not-an-email' }],
    ['missing password', { ...validUser, password: undefined }],
    ['short password', { ...validUser, password: '1234567' }],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
  });
});