import type {Agent} from 'supertest';
import withServer, {
  maintenance1Id, maintenance2Id, maintenance3Id, technicianUserId, machine1Id, machine2Id, site1Id} 
  from '../helpers/withServer';
import {loginAdmin, loginManager, loginResponsible, loginTechnician} from '../helpers/login';

describe('Maintenances', () => {
  // Tests fail if we don't set this timeout as it might take too long to finish authenticating
  jest.setTimeout(30000);

  let request: Agent;
  let adminToken: string;
  let managerToken: string;
  let responsibleToken: string;
  let technicianToken: string;

  withServer((agent) => request = agent);

  beforeAll(async () => {
    adminToken = await loginAdmin(request);
    managerToken = await loginManager(request);
    responsibleToken = await loginResponsible(request);
    technicianToken = await loginTechnician(request);
  });
  
  // GET /maintenances/:id
  describe('GET /api/maintenances/:id', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/maintenances/invalid-id')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 404 Not Found for a non-existent maintenance ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.get(`/api/maintenances/${nonExistentSiteId}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No maintenance with this id exists');
    });

    it('should return 200 OK and maintenance details for an ADMIN user', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: maintenance1Id,
        reason: 'MaintenanceReasonA',
        reporter_id: technicianUserId,
      });
    });

    it('should return 200 OK and maintenance details for a MANAGER user (even if not responsible)', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`)
        .set('Authorization', managerToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(maintenance1Id);
      expect(response.body.reporter_id).toBe(technicianUserId);
    });

    it('should return 200 OK and maintenance details for a RESPONSIBLE user', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`)
        .set('Authorization', responsibleToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(maintenance1Id);
      expect(response.body.reporter_id).toBe(technicianUserId);
    });

    it('should return the correct maintenance details in the response body', async () => {
      const response = await request.get(`/api/maintenances/${maintenance1Id}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        starttime: '1970-01-01T07:00:00.000Z',
        endtime: '1970-01-01T15:00:00.000Z',
        maintenancedate: '2023-04-30T00:00:00.000Z',
        reason: 'MaintenanceReasonA',
        remarks: 'MaintenanceRemarksA',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
      });
    });
  });

  // GET /machines/:id/maintenances/lastMaintenance
  describe('GET /api/machines/:id/maintenances/lastMaintenance', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/machines/${machine1Id}/maintenances/lastMaintenance`);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/machines/invalid-id/maintenances/lastMaintenance')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 404 Not Found for a non-existent maintenance ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.get(`/api/machines/${nonExistentSiteId}/maintenances/lastMaintenance`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No maintenance found for this machine');
    });

    it('should return 200 OK and maintenance details for an ADMIN user', async () => {
      const response = await request.get(`/api/machines/${machine1Id}/maintenances/lastMaintenance`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: maintenance2Id,
        reason: 'MaintenanceReasonB',
        reporter_id: technicianUserId,
      });
    });

    it('should return 200 OK and maintenance details for a MANAGER user', async () => {
      const response = await request.get(`/api/machines/${machine1Id}/maintenances/lastMaintenance`)
        .set('Authorization', managerToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: maintenance2Id,
        reason: 'MaintenanceReasonB',
        reporter_id: technicianUserId,
      });
    });

    it('should return 200 OK and maintenance details for a RESPONSIBLE user', async () => {
      const response = await request.get(`/api/machines/${machine1Id}/maintenances/lastMaintenance`)
        .set('Authorization', responsibleToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: maintenance2Id,
        reason: 'MaintenanceReasonB',
        reporter_id: technicianUserId,
      });
    });

    it('should return the correct maintenance details in the response body', async () => {
      const response = await request.get(`/api/machines/${machine1Id}/maintenances/lastMaintenance`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        starttime: '1970-01-01T07:00:00.000Z',
        endtime: '1970-01-01T15:00:00.000Z',
        maintenancedate: '2024-04-30T00:00:00.000Z',
        reason: 'MaintenanceReasonB',
        remarks: 'MaintenanceRemarksB',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
      });
    });
  });

  // GET /sites/:id/maintenances
  describe('GET /api/sites/:id/maintenances', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/sites/${site1Id}/maintenances`);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/sites/invalid-id/maintenances')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 404 Not Found for a non-existent site ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.get(
        `/api/sites/${nonExistentSiteId}/maintenances?page=1&amount=10&filterLatest=false`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No site found with this ID');
    });

    it('should return 200 OK and last maintenance per machine of a site for an ADMIN user', async () => {
      const response = await request.get(
        `/api/sites/${site1Id}/maintenances?page=1&amount=10&filterLatest=true`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance2Id)).toBe(true);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance3Id)).toBe(true);
      const maintenanceAlpha = response.body.items.find((maintenance: any) => maintenance.id === maintenance2Id);
      expect(maintenanceAlpha).toMatchObject({
        id: maintenance2Id,
        maintenancedate: '2024-04-30T00:00:00.000Z',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
        Machine: {
          code: 'MachineCodeA',
          name: 'MachineNameA',
          site_id: site1Id,
        },
        User: {
          firstname: 'Technician',
          lastname: 'LastName',
        },
      });
    });

    it('should return 200 OK and recent maintenances of a site for an ADMIN user', async () => {
      const response = await request.get(
        `/api/sites/${site1Id}/maintenances?page=1&amount=10&filterLatest=false`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance3Id)).toBe(true);
      const maintenanceAlpha = response.body.items.find((maintenance: any) => maintenance.id === maintenance3Id);
      expect(maintenanceAlpha).toMatchObject({
        id: maintenance3Id,
        status: 'COMPLETED',
        machine_id: machine2Id,
        reporter_id: technicianUserId,
        Machine: {
          code: 'MachineCodeB',
          name: 'MachineNameB',
          site_id: site1Id,
        },
        User: {
          firstname: 'Technician',
          lastname: 'LastName',
        },
      });
    });

    it('should return maintenances filtered by status if status is explicitly provided', async () => {
      const response = await request.get(
        `/api/sites/${site1Id}/maintenances?page=1&amount=10&status=COMPLETED&filterLatest=false`,
      ).set('Authorization', adminToken);
    
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
      for (const item of response.body.items) {
        expect(item.status).toBe('COMPLETED');
      }
    });    
  });

  // GET /users/:id/maintenances
  describe('GET /api/users/:id/maintenances', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get('/api/users/me/maintenances');
      expect(response.statusCode).toBe(401);
    });

    it('should return 403 Forbidden for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/users/invalid-id/maintenances')
        .set('Authorization', technicianToken);
      expect(response.statusCode).toBe(403);
      expect(response.body.code).toBe('FORBIDDEN');
    });

    it('should return 403 Forbidden for an invalid ID format (other users id)', async () => {
      const response = await request.get('/api/users/1/maintenances')
        .set('Authorization', technicianToken);
      expect(response.statusCode).toBe(403);
      expect(response.body.code).toBe('FORBIDDEN');
    });

    it('should return 200 OK and last maintenance per machine for a TECHNICIAN user', async () => {
      const response = await request.get(
        '/api/users/me/maintenances?page=1&amount=10&filterLatest=true')
        .set('Authorization', technicianToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(2);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance2Id)).toBe(true);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance3Id)).toBe(true);
      const maintenanceAlpha = response.body.items.find((maintenance: any) => maintenance.id === maintenance2Id);
      expect(maintenanceAlpha).toMatchObject({
        id: maintenance2Id,
        maintenancedate: '2024-04-30T00:00:00.000Z',
        status: 'COMPLETED',
        machine_id: machine1Id,
        reporter_id: technicianUserId,
        Machine: {
          code: 'MachineCodeA',
          name: 'MachineNameA',
          site_id: site1Id,
        },
        User: {
          firstname: 'Technician',
          lastname: 'LastName',
        },
      });
    });

    it('should return 200 OK and recent maintenances for a TECHNICIAN user', async () => {
      const response = await request.get(
        '/api/users/me/maintenances?page=1&amount=10&filterLatest=false')
        .set('Authorization', technicianToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
      expect(response.body.items.some((maintenance: any) => maintenance.id === maintenance3Id)).toBe(true);
      const maintenanceAlpha = response.body.items.find((maintenance: any) => maintenance.id === maintenance3Id);
      expect(maintenanceAlpha).toMatchObject({
        id: maintenance3Id,
        status: 'COMPLETED',
        machine_id: machine2Id,
        reporter_id: technicianUserId,
        Machine: {
          code: 'MachineCodeB',
          name: 'MachineNameB',
          site_id: site1Id,
        },
        User: {
          firstname: 'Technician',
          lastname: 'LastName',
        },
      });
    });

    it('should return maintenances filtered by status if status is explicitly provided', async () => {
      const response = await request.get(
        '/api/users/me/maintenances?page=1&amount=10&status=COMPLETED&filterLatest=false')
        .set('Authorization', technicianToken);
    
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
      for (const item of response.body.items) {
        expect(item.status).toBe('COMPLETED');
      }
    });    
  });
});