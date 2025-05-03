import type {Agent} from 'supertest';
import withServer, {
  site1Id,
  machine1Id,
  technicianUserId,
} from '../helpers/withServer';
import {loginAdmin, loginManager, loginResponsible} from '../helpers/login';
import {prisma} from '../../src/data';

describe('Machines (/api/machines)', () => {
  // Tests fail if we don't set this timeout as it might take too long to finish authenticating
  jest.setTimeout(30000);

  let request: Agent;
  let adminToken: string;
  let managerToken: string;
  let responsibleToken: string;
  let createdMachineId: number | null = null;

  withServer((agent) => request = agent);

  beforeAll(async () => {
    adminToken = await loginAdmin(request);
    managerToken = await loginManager(request);
    responsibleToken = await loginResponsible(request);
  });

  afterEach(async () => {
    if (createdMachineId) {
      await prisma.machine.delete({where: {id: createdMachineId}});
      createdMachineId = null;
    }
  });

  describe('GET /api/machines', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/machines/sites/${site1Id}
?page=1&amount=999&filterActive=true&filterStatus=&filterProductionStatus=&filterString=`);
      expect(response.statusCode).toBe(401);
      expect(response.body.code).toBe('UNAUTHORIZED');
    });

    it('should return 200 OK and return machines for a RESPONSIBLE user', async () => {
      const response = await request.get(`/api/machines/sites/${site1Id}
?page=1&amount=999&filterActive=true&filterStatus=&filterProductionStatus=&filterString=`)
        .set('Authorization', responsibleToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
    });
  });

  describe('GET /api/machines/:id', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/machines/${machine1Id}`);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/machines/invalid-id')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 404 Not Found for a non-existent machine ID', async () => {
      const nonExistentMachineId = 999999;
      const response = await request.get(`/api/machines/${nonExistentMachineId}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No machine with this id exists');
    });

    it('should return 200 OK and machine details for a MANAGER user (even if not responsible)', async () => {
      const response = await request.get(`/api/machines/${machine1Id}`)
        .set('Authorization', managerToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(machine1Id);
    });
  });

  describe('PUT /api/machines/:id', () => {
    const updateData = {
      active: true,
      name: 'UpdatedMachineNameA',
      code: 'MCH-000001',
      image_name: null,
      last_downtime: null,
      productinfo: 'test',
      productionstatus: 'HEALTHY',
      status: 'RUNNING',
      technician_id: technicianUserId,
      site_id: site1Id,
    };

    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.put(`/api/machines/${machine1Id}`).send(updateData);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.put('/api/machines/invalid-id')
        .set('Authorization', adminToken)
        .send(updateData);
      expect(response.statusCode).toBe(400);
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 400 for a non-existent machine ID', async () => {
      const nonExistentMachineId = 999999;
      const response = await request.put(`/api/machines/${nonExistentMachineId}`)
        .set('Authorization', adminToken)
        .send(updateData);
      expect(response.statusCode).toBe(400);
    });

    it('should return 400 Bad Request on validation error (e.g., empty name)', async () => {
      const invalidData = {...updateData, name: ''};
      const response = await request.put(`/api/machines/${machine1Id}`)
        .set('Authorization', adminToken)
        .send(invalidData);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should return 400 Bad Request (Validation Failed) when updating name to an existing name (of another machine)',
      async () => {
        const duplicateNameData = {...updateData, name: 'MachineNameA', technician_id: technicianUserId};
        const response = await request.put(`/api/machines/${machine1Id}`)
          .set('Authorization', adminToken)
          .send(duplicateNameData);
        expect(response.statusCode).toBe(400);
        expect(response.body.code).toBe('VALIDATION_FAILED');
      });

    it('should return 404 Conflict when updating site_id to non-existent site', async () => {
      const nonExistentSiteId = 888888;
      const invalidRespData = {...updateData, site_id: nonExistentSiteId, technician_id: technicianUserId};
      const response = await request.put(`/api/machines/${machine1Id}`)
        .set('Authorization', adminToken)
        .send(invalidRespData);
      expect(response.statusCode).toBe(409);
      expect(response.body.code).toBe('CONFLICT');
      expect(response.body.message).toContain('There is a conflict with the foreign key');
    });

    it('should return 200 OK and updated machine details for an ADMIN user', async () => {
      const randomMachineName = crypto.randomUUID();
      const adminUpdateData = {...updateData, name: randomMachineName, site_id: site1Id,
        technician_id: technicianUserId};
      const response = await request.put(`/api/machines/${machine1Id}`)
        .set('Authorization', adminToken)
        .send(adminUpdateData);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(machine1Id);
      expect(response.body.name).toBe(randomMachineName);
    });
  });
});
