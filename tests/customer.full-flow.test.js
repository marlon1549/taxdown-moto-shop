"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const supertest_1 = __importDefault(require("supertest"));
const app_1 = __importDefault(require("../src/app"));
const mongoose_1 = __importDefault(require("mongoose"));
const PROTECTED_ROUTE = '/api/v1/customers';
const AUTH_ROUTE = '/api/v1/auth';
const adminUserCredentials = {
    email: 'admin@moto.com',
    password: 'AdminPassword123',
    firstName: 'Admin',
    lastName: 'User',
    address: 'HQ Address',
    phone: '1112223334'
};
const customerCreationData = {
    firstName: 'CRUD',
    lastName: 'Test',
    email: 'crud.test@moto.com',
    phone: '1234567890',
    address: 'Av. CRUD 101'
};
describe('Customer Full CRUD and Specific Requirements Test Suite', () => {
    let adminToken;
    beforeAll(async () => {
        await (0, supertest_1.default)(app_1.default).post(`${AUTH_ROUTE}/signup`).send(adminUserCredentials).catch(() => { });
        await mongoose_1.default.connection.collection('users').updateOne({ email: adminUserCredentials.email }, { $set: { role: 'admin' } });
        const loginRes = await (0, supertest_1.default)(app_1.default)
            .post(`${AUTH_ROUTE}/login`)
            .send({ email: adminUserCredentials.email, password: adminUserCredentials.password })
            .expect(200);
        adminToken = loginRes.body.token;
    });
    beforeEach(async () => {
        await mongoose_1.default.connection.collection('customers').deleteMany({});
    });
    it('S1. should return 401 Unauthorized without token (Security Check)', async () => {
        await (0, supertest_1.default)(app_1.default).get(PROTECTED_ROUTE).expect(401);
        await (0, supertest_1.default)(app_1.default).post(PROTECTED_ROUTE).send(customerCreationData).expect(401);
    });
    it('S2. should return 403 Forbidden with an invalid token format (Security Check)', async () => {
        await (0, supertest_1.default)(app_1.default)
            .get(PROTECTED_ROUTE)
            .set('Authorization', 'Bearer invalid.token.format')
            .expect(403);
    });
    it('1. POST & PUT: should complete basic CRUD cycle', async () => {
        const initialCredit = 0;
        const testEmail = 'crud.cycle.read@test.com';
        const postRes = await (0, supertest_1.default)(app_1.default)
            .post(PROTECTED_ROUTE)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ ...customerCreationData, email: testEmail })
            .expect(201);
        const customerId = postRes.body.data.id;
        const newAddress = "New Secure Location 500";
        const putRes = await (0, supertest_1.default)(app_1.default)
            .put(`${PROTECTED_ROUTE}/${customerId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ address: newAddress, availableCredit: 999 })
            .expect(200);
        expect(putRes.body.data.address).toBe(newAddress);
        expect(putRes.body.data.availableCredit).toBe(initialCredit);
    });
    it('2. POST /customers: should return 409 Conflict for existing email', async () => {
        await (0, supertest_1.default)(app_1.default).post(PROTECTED_ROUTE).set('Authorization', `Bearer ${adminToken}`).send({ ...customerCreationData, email: 'conflict@test.com' }).expect(201);
        await (0, supertest_1.default)(app_1.default)
            .post(PROTECTED_ROUTE)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ ...customerCreationData, email: 'conflict@test.com' })
            .expect(409);
    });
    it('3. POST /customers: should return 400 Bad Request for missing required fields', async () => {
        const invalidData = {
            ...customerCreationData,
            email: 'invalid.data@email.com',
            address: ''
        };
        await (0, supertest_1.default)(app_1.default)
            .post(PROTECTED_ROUTE)
            .set('Authorization', `Bearer ${adminToken}`)
            .send(invalidData)
            .expect(400);
    });
    it('4. ADD CREDIT & DELETE: should complete the remaining specific flows', async () => {
        const client1Res = await (0, supertest_1.default)(app_1.default).post(PROTECTED_ROUTE).set('Authorization', `Bearer ${adminToken}`).send({ ...customerCreationData, email: 'low@c.com' }).expect(201);
        const client2Res = await (0, supertest_1.default)(app_1.default).post(PROTECTED_ROUTE).set('Authorization', `Bearer ${adminToken}`).send({ ...customerCreationData, email: 'mid@c.com' }).expect(201);
        const client3Res = await (0, supertest_1.default)(app_1.default).post(PROTECTED_ROUTE).set('Authorization', `Bearer ${adminToken}`).send({ ...customerCreationData, email: 'high@c.com' }).expect(201);
        const client1Id = client1Res.body.data.id;
        const client2Id = client2Res.body.data.id;
        const client3Id = client3Res.body.data.id;
        await (0, supertest_1.default)(app_1.default).post(`${PROTECTED_ROUTE}/${client1Id}/credit`).set('Authorization', `Bearer ${adminToken}`).send({ amount: 100 });
        await (0, supertest_1.default)(app_1.default).post(`${PROTECTED_ROUTE}/${client2Id}/credit`).set('Authorization', `Bearer ${adminToken}`).send({ amount: 500 });
        await (0, supertest_1.default)(app_1.default).post(`${PROTECTED_ROUTE}/${client3Id}/credit`).set('Authorization', `Bearer ${adminToken}`).send({ amount: 300 });
        const orderRes = await (0, supertest_1.default)(app_1.default)
            .get(`${PROTECTED_ROUTE}?orderBy=credit`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(200);
        const clients = orderRes.body.data;
        expect(clients[0].availableCredit).toBe(500);
        expect(clients[1].availableCredit).toBe(300);
        expect(clients[2].availableCredit).toBe(100);
        await (0, supertest_1.default)(app_1.default)
            .delete(`${PROTECTED_ROUTE}/${client1Id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(204);
        await (0, supertest_1.default)(app_1.default)
            .get(`${PROTECTED_ROUTE}/${client1Id}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .expect(404);
    });
});
