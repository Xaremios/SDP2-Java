import type {Agent} from 'supertest';
import withServer, {maintenance1Id} from '../helpers/withServer';
// import {loginAdmin, loginManager, loginResponsible} from '../helpers/login';

describe('Maintenances', () => {
  // Tests fail if we don't set this timeout as it might take too long to finish authenticating
  jest.setTimeout(30000);

  let request: Agent;
  // let adminToken: string;
  // let managerToken: string;
  // let responsibleToken: string;

  withServer((agent) => request = agent);

  beforeAll(async () => {
    // adminToken = await loginAdmin(request);
    // managerToken = await loginManager(request);
    // responsibleToken = await loginResponsible(request);
  });
  
  // GET /maintenances/:id
  describe('GET /api/maintenances/:id', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`);
      expect(response.statusCode).toBe(401);
    });
  });

  // GET /machines/:id/maintenances/lastMaintenance
  describe('GET /api/machines/:id/maintenances/lastMaintenance', () => {
  });

  // GET /sites/:id/maintenances
  describe('GET /api/sites/:id/maintenances', () => {
  });
});