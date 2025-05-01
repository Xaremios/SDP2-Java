import type {Agent} from 'supertest';
import withServer, {maintenance1Id, maintenance2Id, technicianUserId, machine1Id, site1Id} from '../helpers/withServer';
import {loginAdmin, loginManager, loginResponsible} from '../helpers/login';

describe('Maintenances', () => {
  // Tests fail if we don't set this timeout as it might take too long to finish authenticating
  jest.setTimeout(30000);

  let request: Agent;
  let adminToken: string;
  let managerToken: string;
  let responsibleToken: string;

  withServer((agent) => request = agent);

  beforeAll(async () => {
    adminToken = await loginAdmin(request);
    managerToken = await loginManager(request);
    responsibleToken = await loginResponsible(request);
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
    // const url = `/api/sites/${site1Id}/maintenances?page=1&amount=10&filterLatest=false`;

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
      const response = await request.get(`/api/sites/${nonExistentSiteId}/maintenances`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No site with this id exists');
    });

    // it('should return 200 OK and all maintenances of a site for an ADMIN user', async () => {
    //   const response = await request.get(url).set('Authorization', adminToken);
    //   expect(response.statusCode).toBe(200);
    //   expect(response.body.items).toBeInstanceOf(Array);
    //   expect(response.body.items.length).toBeGreaterThanOrEqual(2);
    //   expect(response.body.items.some((site: any) => site.id === site1Id)).toBe(true);
    //   expect(response.body.items.some((site: any) => site.id === site2Id)).toBe(true);
    //   const siteAlpha = response.body.items.find((site: any) => site.id === site1Id);
    //   expect(siteAlpha).toMatchObject({
    //     id: site1Id,
    //     name: 'SiteNameA',
    //     city: 'SiteCityA',
    //     country: 'SiteCountryA',
    //     street: 'SiteStreetA',
    //     streetnumber: 100,
    //     zipcode: 9000,
    //     active: true,
    //     box: null,
    //     responsible: {
    //       id: responsibleUserId,
    //       firstname: 'Responsible',
    //       lastname: 'LastName',
    //       role: 'RESPONSIBLE',
    //     },
    //   });
    // });
  });
});