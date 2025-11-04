import request, { Response, Test } from 'supertest';
import app from '../src/app';

const AUTH_ROUTE = '/api/v1/auth';
const USERS_ROUTE = '/api/v1/users';

const UNIQUE = Date.now();

const standardUserCredentials = {
  email: `standard+${UNIQUE}@test.com`,
  password: 'UserPass123',
  firstName: 'Std',
  lastName: 'User',
  address: '123 Main St',
  phone: '5551112222',
};

function req(method: 'get' | 'post' | 'put' | 'patch' | 'delete', url: string): Test {
  return request(app)[method](url);
}

async function expectStatus(test: Test, expected: number, label: string): Promise<Response> {
  const res = await test.catch((err) => {
    throw err;
  });

  expect(res.status).toBe(expected);
  return res;
}

async function expectOneOfStatus(
  test: Test,
  expectedList: number[],
  label: string
): Promise<Response> {
  const res = await test.catch((err) => {
    throw err;
  });

  expect(expectedList).toContain(res.status);
  return res;
}

describe('User Security (sin bootstrap de admin por signup)', () => {
  let standardToken: string;

  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

    await expectStatus(
      req('post', `${AUTH_ROUTE}/signup`).send(standardUserCredentials),
      201,
      'POST /auth/signup (standard)'
    );

    const stdLogin = await expectStatus(
      req('post', `${AUTH_ROUTE}/login`).send({
        email: standardUserCredentials.email,
        password: standardUserCredentials.password,
      }),
      200,
      'POST /auth/login (standard)'
    );
    standardToken = stdLogin.body?.token;
    expect(standardToken).toBeDefined();
  });

  it('1. GET /users: 401 Unauthorized sin token', async () => {
    await expectStatus(req('get', USERS_ROUTE), 401, 'GET /users (sin token)');
  });

  it('2. GET /users: 401/403 para usuario estándar (no admin)', async () => {
    const res = await expectOneOfStatus(
      req('get', USERS_ROUTE).set('Authorization', `Bearer ${standardToken}`),
      [401, 403],
      'GET /users (standard)'
    );

    if (res.status === 401 && res.body?.message) {
      expect(res.body.message).toMatch(/no autenticado|rol no encontrado/i);
    }
  });

});
