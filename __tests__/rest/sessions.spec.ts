import type {Agent} from 'supertest';
import {prisma} from '../../src/data';
import withServer from '../helpers/withServer';
import {hashPassword} from '../../src/core/password';

describe('Sessions', () => {

  let supertest: Agent;

  withServer((s) => supertest = s);

  describe('POST /api/sessions', () => {

    const url = '/api/sessions';

    beforeAll(async () => {
      const passwordHash = await hashPassword('kaas');
      await prisma.user.create({
        data: {
          id: 3,
          active: true,
          dob: new Date(1743348479363).toISOString(),
          email: 'test3@test.com',
          firstname: 'Test3',
          lastname: 'user',
          password: passwordHash,
          phone: '4677356732',
          role: 'TECHNICIAN',
          city: 'Stad',
          country: 'land',
          street: 'straat',
          streetnumber: 12,
          zipcode: 2357,
          site_id: 1,
        },
      });
    });

    afterAll(async () => {
      await prisma.user.updateMany({
        data: {
          site_id: null,
        },
      });
    });

    it('should 200 and return the token when succesfully logged in', async () => {
      const response = await supertest.post(url)
        .send({
          email: 'test3@test.com',
          password: 'kaas',
        });

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toBeTruthy();
    });

    it('should 401 with wrong email', async () => {
      const response = await supertest.post(url)
        .send({
          email: 'invalid@hogent.be',
          password: 'kaas',
        });

      expect(response.statusCode).toBe(401);
      expect(response.body).toMatchObject({
        code: 'UNAUTHORIZED',
        message: 'The given email and password do not match',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 401 with wrong password', async () => {
      const response = await supertest.post(url)
        .send({
          email: 'test3@test.com',
          password: 'invalidpassword',
        });

      expect(response.statusCode).toBe(401);
      expect(response.body).toMatchObject({
        code: 'UNAUTHORIZED',
        message: 'The given email and password do not match',
      });
      expect(response.body.stack).toBeTruthy();
    });

    it('should 400 with invalid email', async () => {
      const response = await supertest.post(url)
        .send({
          email: 'invalid',
          password: 'kaas',
        });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('email');
    });

    it('should 400 when no password given', async () => {
      const response = await supertest.post(url)
        .send({ email: 'test3@test.com' });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('password');
    });

    it('should 400 when no email given', async () => {
      const response = await supertest.post(url)
        .send({ password: 'kaas' });

      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('email');
    });
  });
});
