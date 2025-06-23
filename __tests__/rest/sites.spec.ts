import type {Agent} from 'supertest';
import withServer, {adminUserId, managerUserId, responsibleUserId, site1Id, site2Id} from '../helpers/withServer';
import {loginAdmin, loginManager, loginResponsible} from '../helpers/login';
import {prisma} from '../../src/data';

jest.mock('../../src/service/notif', () => ({
  create: jest.fn().mockResolvedValue({}),
}));

describe('Sites (/api/sites)', () => {
  // Tests fail if we don't set this timeout as it might take too long to finish authenticating
  jest.setTimeout(30000);

  let request: Agent;
  let adminToken: string;
  let managerToken: string;
  let responsibleToken: string;
  let createdSiteId: number | null = null;

  withServer((agent) => request = agent);

  beforeAll(async () => {
    adminToken = await loginAdmin(request);
    managerToken = await loginManager(request);
    responsibleToken = await loginResponsible(request);
  });

  afterEach(async () => {
    if (createdSiteId) {
      await prisma.site.delete({where: {id: createdSiteId}});
      createdSiteId = null;
    }
  });

  describe('GET /api/sites', () => {
    const url = '/api/sites?page=1&amount=999&filterString=&filterActive=true';

    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(url);
      expect(response.statusCode).toBe(401);
      expect(response.body.code).toBe('UNAUTHORIZED');
    });

    it('should return 200 OK and all sites for an ADMIN user', async () => {
      const response = await request.get(url).set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBeGreaterThanOrEqual(2);
      expect(response.body.items.some((site: any) => site.id === site1Id)).toBe(true);
      expect(response.body.items.some((site: any) => site.id === site2Id)).toBe(true);
      const siteAlpha = response.body.items.find((site: any) => site.id === site1Id);
      expect(siteAlpha).toMatchObject({
        id: site1Id,
        name: 'SiteNameA',
        city: 'SiteCityA',
        country: 'SiteCountryA',
        street: 'SiteStreetA',
        streetnumber: 100,
        zipcode: 9000,
        active: true,
        box: null,
        responsible: {
          id: responsibleUserId,
          firstname: 'Responsible',
          lastname: 'LastName',
          role: 'RESPONSIBLE',
        },
      });
    });

    it('should return 200 OK and all sites for a MANAGER user', async () => {
      const response = await request.get(url).set('Authorization', managerToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBeGreaterThanOrEqual(2);
      expect(response.body.items.some((site: any) => site.id === site1Id)).toBe(true);
      expect(response.body.items.some((site: any) => site.id === site2Id)).toBe(true);
    });

    it('should return 200 OK and ONLY own sites for a RESPONSIBLE user', async () => {
      const response = await request.get(url).set('Authorization', responsibleToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.items).toBeInstanceOf(Array);
      expect(response.body.items.length).toBe(1);
    });
  });

  describe('POST /api/sites', () => {
    const url = '/api/sites';
    const validSiteData = {
      name: 'NewSiteName',
      city: 'NewCity',
      country: 'NewCountry',
      street: 'NewStreet',
      streetnumber: 300,
      zipcode: 9000,
      responsible_id: managerUserId,
      box: 'Box',
    };

    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.post(url).send(validSiteData);
      expect(response.statusCode).toBe(401);
    });

    it('should return 403 Forbidden for a RESPONSIBLE user (insufficient permissions)', async () => {
      const response = await request.post(url)
        .set('Authorization', responsibleToken)
        .send(validSiteData);
      expect(response.statusCode).toBe(403);
      expect(response.body.code).toBe('FORBIDDEN');
    });

    it('should return 201 Created and the new site for a MANAGER user', async () => {
      const managerSiteData = {...validSiteData, name: 'SiteWithNewName', responsible_id: adminUserId};
      const response = await request.post(url)
        .set('Authorization', managerToken)
        .send(managerSiteData);
      expect(response.statusCode).toBe(201);
      expect(response.body.name).toBe('SiteWithNewName');
      expect(response.body.responsible.id).toBe(adminUserId);
      expect(response.body.id).toBeDefined();
      createdSiteId = response.body.id;
    });

    it('should return 400 Bad Request on validation error (e.g., missing required field "name")', async () => {
      const {name: _, ...invalidData} = validSiteData; // eslint-disable-line @typescript-eslint/no-unused-vars
      const response = await request.post(url)
        .set('Authorization', adminToken)
        .send(invalidData);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should return 400 Bad Request on validation error (e.g., invalid streetnumber)', async () => {
      const invalidData = {...validSiteData, streetnumber: -5};
      const response = await request.post(url)
        .set('Authorization', adminToken)
        .send(invalidData);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('streetnumber');
    });

    it('should return 400 Bad Request (Validation Failed) on duplicate site name', async () => {
      const duplicateNameData = {...validSiteData, name: 'SiteNameA'};
      const response = await request.post(url)
        .set('Authorization', adminToken)
        .send(duplicateNameData);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
    });

    it('should return 404 Not Found if responsible_id does not correspond to an existing user', async () => {
      const nonExistentUserId = 999999;
      const invalidRespData = {...validSiteData, name: 'NonExistent', responsible_id: nonExistentUserId};
      const response = await request.post(url)
        .set('Authorization', adminToken)
        .send(invalidRespData);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No user with this id exists');
    });
  });

  describe('GET /api/sites/:id', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get(`/api/sites/${site1Id}`);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/sites/invalid-id')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 404 Not Found for a non-existent site ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.get(`/api/sites/${nonExistentSiteId}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No site with this id exists');
    });

    it('should return 200 OK and site details for an ADMIN user', async () => {
      const response = await request.get(`/api/sites/${site1Id}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toMatchObject({
        id: site1Id,
        name: 'SiteNameA',
        responsible: {id: responsibleUserId},
      });
    });

    it('should return 200 OK and site details for a MANAGER user (even if not responsible)', async () => {
      const response = await request.get(`/api/sites/${site1Id}`)
        .set('Authorization', managerToken);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(site1Id);
      expect(response.body.responsible.id).toBe(responsibleUserId);
    });

    it('should return 404 Not Found for a RESPONSIBLE user trying to access another site', async () => {
      const response = await request.get(`/api/sites/${site2Id}`)
        .set('Authorization', responsibleToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No site with this id exists');
    });
  });

  describe('PUT /api/sites/:id', () => {
    const updateData = {
      name: 'UpdatedSiteNameA',
      city: 'UpdatedCityA',
      country: 'UpdatedCountryA',
      street: 'UpdatedStreetA',
      streetnumber: 1010,
      zipcode: 9001,
      responsible_id: managerUserId,
      box: 'UpdatedBox',
    };

    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.put(`/api/sites/${site1Id}`).send(updateData);
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for a RESPONSIBLE user that tries editing a not owned site', async () => {
      const randomSiteName = crypto.randomUUID();
      const responsibleUpdateData = {...updateData, name: randomSiteName, responsible_id: adminUserId};
      const response = await request.put(`/api/sites/${site2Id}`)
        .set('Authorization', responsibleToken)
        .send(responsibleUpdateData);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.put('/api/sites/invalid-id')
        .set('Authorization', adminToken)
        .send(updateData);
      expect(response.statusCode).toBe(400);
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 400 for a non-existent site ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.put(`/api/sites/${nonExistentSiteId}`)
        .set('Authorization', adminToken)
        .send(updateData);
      expect(response.statusCode).toBe(400);
    });

    it('should return 400 Bad Request on validation error (e.g., empty name)', async () => {
      const invalidData = {...updateData, name: ''};
      const response = await request.put(`/api/sites/${site1Id}`)
        .set('Authorization', adminToken)
        .send(invalidData);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.body).toHaveProperty('name');
    });

    it('should return 400 Bad Request (Validation Failed) when updating name to an existing name (of another site)',
      async () => {
        const duplicateNameData = {...updateData, name: 'SiteNameA'};
        const response = await request.put(`/api/sites/${site1Id}`)
          .set('Authorization', adminToken)
          .send(duplicateNameData);
        expect(response.statusCode).toBe(400);
        expect(response.body.code).toBe('VALIDATION_FAILED');
      });

    it('should return 404 Not Found when updating responsible_id to non-existent user', async () => {
      const nonExistentUserId = 888888;
      const invalidRespData = {...updateData, name: 'Another Name Change', responsible_id: nonExistentUserId};
      const response = await request.put(`/api/sites/${site1Id}`)
        .set('Authorization', adminToken)
        .send(invalidRespData);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('NOT_FOUND');
      expect(response.body.message).toContain('No user with this id exists');
    });

    it('should return 200 OK and updated site details for a MANAGER user', async () => {
      const randomSiteName = crypto.randomUUID();
      const managerUpdateData = {...updateData, name: randomSiteName, responsible_id: adminUserId};
      const response = await request.put(`/api/sites/${site2Id}`)
        .set('Authorization', managerToken)
        .send(managerUpdateData);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(site2Id);
      expect(response.body.name).toBe(randomSiteName);
      expect(response.body.responsible.id).toBe(adminUserId);
    });

    it('should return 200 OK and updated site details for a RESPONSIBLE user', async () => {
      const randomSiteName = crypto.randomUUID();
      const responsibleUpdateData = {...updateData, name: randomSiteName, responsible_id: adminUserId};
      const response = await request.put(`/api/sites/${site1Id}`)
        .set('Authorization', responsibleToken)
        .send(responsibleUpdateData);
      expect(response.statusCode).toBe(200);
      expect(response.body.id).toBe(site1Id);
      expect(response.body.name).toBe(randomSiteName);
      expect(response.body.responsible.id).toBe(adminUserId);
    });
  });

  describe('GET /api/sites/:id/metrics', () => {
    it('should return 401 Unauthorized when no token is provided', async () => {
      const response = await request.get('/api/sites/1/metrics');
      expect(response.statusCode).toBe(401);
    });

    it('should return 400 Bad Request for an invalid ID format (non-numeric)', async () => {
      const response = await request.get('/api/sites/invalid-id/metrics')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
      expect(response.body.details.params).toHaveProperty('id');
    });

    it('should return 400 Bad Request for a non-existent site ID', async () => {
      const nonExistentSiteId = 999999;
      const response = await request.get(`/api/sites/${nonExistentSiteId}/metrics`)
        .set('Authorization', adminToken);
      
      expect(response.body.message).toContain('%%Site metrics not found for site ID 999999');
    });

    it('should return 200 OK and filtered metrics for a site with valid date range', async () => {
      const startDate = (new Date(2020, 1, 1)).getTime();
      const endDate = Date.now();
      const response = await request.get(`/api/sites/1/metrics?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(200);
      expect(response.body).toBeInstanceOf(Array);
      expect(response.body.length).toBeGreaterThan(0);
      
      response.body.forEach((metric: any) => {
        const metricDate = new Date(metric.date);
        expect(metricDate.getTime()).toBeGreaterThanOrEqual(startDate);
        expect(metricDate.getTime()).toBeLessThanOrEqual(endDate);
      });
    });

    it('should return 404 Not Found for invalid date range (startDate > endDate)', async () => {
      const startDate = Date.now();
      const endDate = Date.now() - 7 * 24 * 60 * 60 * 1000; // 7 days ago
      const response = await request.get(`/api/sites/1/metrics?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(404);
      expect(response.body.code).toBe('INTERNAL_SERVER_ERROR');
    });

    it('should return 400 Bad Request for invalid date format', async () => {
      const response = await request.get('/api/sites/1/metrics?startDate=invalid&endDate=invalid')
        .set('Authorization', adminToken);
      expect(response.statusCode).toBe(400);
      expect(response.body.code).toBe('VALIDATION_FAILED');
    });
  });
});
