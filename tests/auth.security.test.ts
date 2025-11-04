import request, { Response, Test } from 'supertest';
import app from '../src/app';

const AUTH_ROUTE = '/api/v1/auth';
const PROTECTED_ROUTE = '/api/v1/customers';

const UNIQUE = Date.now();
const securityUser = {
  email: `security+${UNIQUE}@test.com`,
  password: 'SecurePass123',
  firstName: 'Test',
  lastName: 'Auth',
  address: '123 Main St',
  phone: '5551112222',
};

function logEnvBrief() {
  const mask = (v?: string) => (v ? v.slice(0, 5) + '…' + v.slice(-4) : v);
  const trunc = (v?: string) => (v ? v.slice(0, 6) + '…' + v.slice(-5) : v);
}

function req(method: 'get' | 'post' | 'put' | 'patch' | 'delete', url: string): Test {
  console.log('[REQ]', method.toUpperCase(), url);
  return request(app)[method](url);
}

async function expectStatus(test: Test, expected: number, label: string): Promise<Response> {
  const res = await test.catch((err) => {
    throw err;
  });
  expect(res.status).toBe(expected);
  return res;
}

describe('Security and JWT Middleware Flow', () => {
  let validClientToken: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';
    logEnvBrief();

    await expectStatus(
      req('post', `${AUTH_ROUTE}/signup`).send(securityUser),
      201,
      'POST /auth/signup (client)'
    );

    const loginRes = await expectStatus(
      req('post', `${AUTH_ROUTE}/login`).send({
        email: securityUser.email,
        password: securityUser.password,
      }),
      200,
      'POST /auth/login (client)'
    );

    validClientToken = loginRes.body?.token;
    expect(validClientToken).toBeDefined();
  });

  it('1. GET /customers: 401 Unauthorized sin token', async () => {
    await expectStatus(req('get', PROTECTED_ROUTE), 401, 'GET /customers sin token');
  });

  it('2. GET /customers: 403 Forbidden con token con formato inválido', async () => {
    await expectStatus(
      req('get', PROTECTED_ROUTE).set('Authorization', 'Bearer invalid.token.format'),
      403,
      'GET /customers token inválido'
    );
  });

  it('3. GET /customers: 200 OK con token CLIENT válido', async () => {
    await expectStatus(
      req('get', PROTECTED_ROUTE).set('Authorization', `Bearer ${validClientToken}`),
      200,
      'GET /customers token válido'
    );
  });
});
