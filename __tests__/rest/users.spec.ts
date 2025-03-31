import withServer from '../helpers/withServer';
import type supertest from 'supertest';
import {login} from '../helpers/login';
import {prisma} from '../../src/data';

describe('Users', () => {

  describe('GET /api/users/:id', () => {

    let request: supertest.Agent;
    let authHeader: string;
    withServer((r) => (request = r));

    beforeAll(async () => {
      jest.setTimeout(10000);
      authHeader = await login(request);
    });

    const url = '/api/users';

    it('should return 200 and the requested user when a valid user ID is provided', async () => {
      const response = await request.get(`${url}/1`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 1,
        firstname: 'Test',
        lastname: 'user',
      });
    });

    it('should 200 and return my user info when passing \'me\' as id', async () => {
      const response = await request.get(`${url}/me`).set('Authorization', authHeader);

      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: 1,
        firstname: 'Test',
        lastname: 'user',
      });
    });

  });

  afterAll(async () => {
    await prisma.user.updateMany({
      data: {
        site_id: null,
      },
    });
  });
});
