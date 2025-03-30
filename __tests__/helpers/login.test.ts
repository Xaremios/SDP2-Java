import supertest from 'supertest';
import createServer from '../../src/createServer';

describe('POST /api/sessions', () => {
  const email = 'admin@example.com';
  const password = 'kaas';

  describe('Auth', () => {

    const requestFactory = () => supertest(createServer).post('/api/sessions');

    it('should 400 when no email provided', async () => {
      const response = await requestFactory().send({ password });

      expect(response.statusCode).toBe(400);
    });

    it('should 400 when no password provided', async () => {
      const response = await requestFactory().send({ email });

      expect(response.statusCode).toBe(400);
    });

    it('should 200 when correct credentials are provided', async () => {
      const response = await requestFactory().send({ email, password });

      expect(response.statusCode).toBe(200);
      expect(response.body.token).toBeDefined();
    });

    it('should 401 when incorrect credentials are provided', async () => {
      const response = await requestFactory().send({
        email: 'wrong@example.com',
        password: 'wrong',
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
