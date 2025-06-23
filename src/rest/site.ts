import Router from '@koa/router';
import * as siteService from '../service/site';
import * as machineService from '../service/machine';
import * as maintenanceService from '../service/maintenance';
import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import {makeRequireRole, requireAuthentication} from '../core/auth';
import Joi from 'joi';
import validate from '../core/validation';
import type {IdParams} from '../types/common';
import * as notifsService from '../service/notif';
import type {
  CreateSiteRequest,
  CreateSiteResponse,
  GetAllSitesLimitedResponse,
  GetAllSitesResponse,
  GetSiteByIdResponse,
  GetSiteMetricResponse,
  GetSiteMetricsResponse,
  UpdateSiteRequest,
  UpdateSiteResponse,
} from '../types/site';
import type {GetAllMaintenancesBySiteResponse} from '../types/maintenance';
import type {
  GetAllMachinesBySiteCoordinatesResponse,
  GetAllMachinesBySiteLimitedResponse,
  GetAllMachinesBySiteResponse,
} from '../types/machine';
import Role from '../core/roles';
import machineStatus from '../core/machineStatus';
import productionStatus from '../core/productionStatus';

/**
 * @swagger
 * tags:
 *   name: Sites
 *   description: Site management and operations
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     SiteMetric:
 *       type: object
 *       properties:
 *         date:
 *           type: number
 *           description: Unix timestamp in milliseconds
 *         scrap:
 *           type: number
 *         scrapPercentageChange:
 *           type: number
 *         machines:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/MachineMetric'
 */

/**
 * @swagger
 * /api/sites/overview:
 *   get:
 *     summary: Get simplified site list
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of sites with limited details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllSitesLimitedResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllSitesLimited = async (ctx: KoaContext<GetAllSitesLimitedResponse>) => {
  const sites = await siteService.getAllSitesLimited(ctx.state.session.userId, ctx.state.session.role);
  ctx.body = {
    items: sites,
  };
};
getAllSitesLimited.validationScheme = null;

/**
 * @swagger
 * /api/sites:
 *   get:
 *     summary: Get paginated site list with filters
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: filterActive
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: filterString
 *         schema:
 *           type: string
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: amount
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Paginated list of sites
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllSitesResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllSites = async (ctx: KoaContext<GetAllSitesResponse>) => {
  const { filterActive, filterString, page, amount } = ctx.query;
  ctx.body = {
    items: await siteService.getAll(
      ctx.state.session.userId,
      ctx.state.session.role,
      filterActive === 'true' ? true : false,
      filterString as string,
      parseInt(page as string),
      parseInt (amount as string),
    ),
    totalCount: await siteService.getCount(
      ctx.state.session.userId,
      ctx.state.session.role,
    ),
  };
};
getAllSites.validationScheme = {
  query: {
    filterActive: Joi.bool(),
    filterString: Joi.string().min(0).max(255),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
  },
};

/**
 * @swagger
 * /api/sites/{id}:
 *   get:
 *     summary: Get site details by ID
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Site details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetSiteByIdResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const getSiteById = async (ctx: KoaContext<GetSiteByIdResponse, IdParams>) => {
  ctx.body = await siteService.getById(
    ctx.params.id,
    ctx.state.session.userId,
    ctx.state.session.role,
  );
};
getSiteById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

/**
 * @swagger
 * /api/sites:
 *   post:
 *     summary: Create new site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *       - roles: [MANAGER, ADMINISTRATOR]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSiteRequest'
 *     responses:
 *       201:
 *         description: Created site details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/CreateSiteResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       403:
 *         $ref: '#/components/responses/403Forbidden'
 */
const createSite = async (ctx: KoaContext<CreateSiteResponse, void, CreateSiteRequest>) => {
  const newSite = await siteService.create({
    ...ctx.request.body,
  });
  await notifsService.create({
    title: 'New site added',
    description: `The site "${newSite.name}" is succesfully added.`,
    site_id: newSite.id,
    timestamp: new Date(),
    isRead: false,
    isNew: true,
  });

  ctx.status = 201;
  ctx.body = newSite;
};
createSite.validationScheme = {
  body: {
    name: Joi.string().min(1).max(255),
    box: Joi.string().max(255).allow(null).optional(),
    city: Joi.string().min(1).max(255),
    country: Joi.string().min(1).max(255),
    street: Joi.string().min(1).max(255),
    streetnumber: Joi.number().integer().positive(),
    zipcode: Joi.number().integer().positive(),
    responsible_id: Joi.number().integer().positive(),
  },
};

/**
 * @swagger
 * /api/sites/{id}:
 *   put:
 *     summary: Update site details
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *       - roles: [MANAGER, ADMINISTRATOR]
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSiteRequest'
 *     responses:
 *       200:
 *         description: Updated site details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateSiteResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       403:
 *         $ref: '#/components/responses/403Forbidden'
 */
const updateSite = async (ctx: KoaContext<UpdateSiteResponse, IdParams, UpdateSiteRequest>) => {
  const siteId = ctx.params.id;
  const userId = ctx.state.session.userId;
  const role = ctx.state.session.role;

  await siteService.getById(siteId, userId, role);

  const updatedSite = await siteService.updateById(ctx.params.id, {
    ...ctx.request.body,
  });

  await notifsService.create({
    title: 'Site edited',
    description: `The site "${updatedSite.name}" is succesfully edited.`,
    site_id: updatedSite.id,
    timestamp: new Date(),
    isRead: false,
    isNew: true,
  });

  ctx.body = updatedSite;
};
updateSite.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string().min(1).max(255),
    box: Joi.string().max(255).allow(null).optional(),
    city: Joi.string().min(1).max(255),
    country: Joi.string().min(1).max(255),
    street: Joi.string().min(1).max(255),
    streetnumber: Joi.number().integer().positive(),
    zipcode: Joi.number().integer().positive(),
    responsible_id: Joi.number().integer().positive(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/maintenances:
 *   get:
 *     summary: Get maintenance records for a site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: amount
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *       - in: query
 *         name: filterLatest
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: filterString
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Paginated maintenance records
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllMaintenancesBySiteResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getMaintenancesBySiteId = async (ctx: KoaContext<GetAllMaintenancesBySiteResponse, { id: number }>) => {
  const { page, amount, filterString, status, filterLatest } = ctx.query;
  const { id } = ctx.params;

  ctx.body = {
    items: await maintenanceService.getAllBySiteId(
      id,
      parseInt(page as string),
      parseInt(amount as string),
      status as string,
      filterLatest === 'true' ? true : false,
      filterString as string,
    ),
    totalCount: await maintenanceService.getCount(
      id,
    ),
  };
};
getMaintenancesBySiteId.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
  query: {
    filterString: Joi.string().allow('').max(255).optional(),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
    status: Joi.string().allow('').max(255).optional(),
    filterLatest: Joi.boolean(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/metric/dates:
 *   get:
 *     summary: Get available metric dates for a site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: List of available metric dates
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: number
 *                 format: int64
 *                 example: 1672531200000
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         description: No metric dates found for site
 */
const getSiteMetricDates = (ctx: KoaContext<number[], IdParams>) => {
  ctx.body = siteService.getSiteMetricDates(ctx.params.id);
};
getSiteMetricDates.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/metrics:
 *   get:
 *     summary: Get site metrics with optional date range
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: number
 *           format: int64
 *           example: 1672531200000
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: number
 *           format: int64
 *           example: 1675123200000
 *     responses:
 *       200:
 *         description: Site metrics data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetSiteMetricsResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         description: No metrics found for site
 */
const getSiteMetrics = (ctx: KoaContext<GetSiteMetricsResponse, IdParams>) => {
  const { startDate, endDate } = ctx.query;
  let metrics;
  
  if (startDate && endDate) {
    metrics = siteService.getSiteMetricsByDateRange(
      ctx.params.id,
      parseInt(startDate as string),
      parseInt(endDate as string),
    );
  } else {
    metrics = siteService.getSiteMetrics(ctx.params.id);
  }

  if (!metrics || metrics.length === 0) {
    ctx.throw(404, `%%Site metrics not found for site ID ${ctx.params.id}.`);
  }

  ctx.body = metrics;
};
getSiteMetrics.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
  },
  query: {
    startDate: Joi.number().integer().positive().optional(),
    endDate: Joi.number().integer().positive().optional(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/metric:
 *   get:
 *     summary: Get specific metric data for a site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: query
 *         name: date
 *         required: true
 *         schema:
 *           type: number
 *           format: int64
 *           example: 1672531200000
 *     responses:
 *       200:
 *         description: Metric details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetSiteMetricResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         description: Metric not found for specified date
 */
const getSiteMetric = (ctx: KoaContext<GetSiteMetricResponse, IdParams>) => {
  const metric = siteService.getSiteMetric(ctx.params.id, ctx.query.date as string);

  if (metric === undefined) {
    ctx.throw(404, `%%Site metric not found for site ID ${ctx.params.id} on the specified date.`);
  }

  ctx.body = metric;
};
getSiteMetric.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
  },
  query: {
    date: Joi.number().integer().positive().required(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/machine/allRunning:
 *   get:
 *     summary: Check if all machines are running
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Running status check result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 allRunning:
 *                   type: boolean
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getMachinesAllRunning = async (ctx: KoaContext<{ allRunning: boolean }, IdParams>) => {
  const allRunning = await machineService.getMachinesAllRunning(ctx.params.id);
  ctx.body = { allRunning };
};
getMachinesAllRunning.validationScheme = { 
  params: {
    id: Joi.number().integer().positive().required(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/machines/overview:
 *   get:
 *     summary: Get simplified machine list for a site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Basic machine information
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllMachinesBySiteLimitedResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllBySiteIdLimited = async (ctx: KoaContext<GetAllMachinesBySiteLimitedResponse, { id: number }>) => {
  const { id } = ctx.params;
  const machines = await machineService.getAllBySiteIdLimited(id);
  ctx.body = {
    items: machines,
  };
};
getAllBySiteIdLimited.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/machines/coordinates:
 *   get:
 *     summary: Get machine coordinates for floor plan
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Machine coordinate data
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllMachinesBySiteCoordinatesResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllBySiteIdFloorPlan = async (ctx: KoaContext<GetAllMachinesBySiteCoordinatesResponse,
  { id: number }>) => {
  const { id } = ctx.params;
  const machines = await machineService.getAllBySiteIdFloorPlan(id);
  ctx.body = {
    items: machines,
  };
};
getAllBySiteIdFloorPlan.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
};

/**
 * @swagger
 * /api/sites/{id}/machines:
 *   get:
 *     summary: Get filtered machines for a site
 *     tags: [Sites]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *       - in: query
 *         name: filterActive
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: filterString
 *         schema:
 *           type: string
 *       - in: query
 *         name: filterStatus
 *         schema:
 *           type: string
 *           enum: [HEALTHY, NEEDS_MAINTENANCE, FAILING]
 *       - in: query
 *         name: filterProductionStatus
 *         schema:
 *           type: string
 *           enum: [RUNNING, STOPPED_AUTO, STOPPED_MANUAL, IN_MAINTENANCE, STARTABLE]
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *       - in: query
 *         name: amount
 *         schema:
 *           type: integer
 *           minimum: 1
 *     responses:
 *       200:
 *         description: Filtered machine list
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllMachinesBySiteResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllBySiteId = async (ctx: KoaContext<GetAllMachinesBySiteResponse, { id: number }>) => {
  const { filterActive, filterString, filterStatus, filterProductionStatus, page, amount } = ctx.query;
  const { id } = ctx.params;
  ctx.body = {
    items: await machineService.getAllBySiteId(
      id,
      filterActive === 'true' ? true : false,
      filterString as string,
      filterStatus as string,
      filterProductionStatus as string,
      parseInt(page as string),
      parseInt(amount as string),
    ),
    totalCount: await machineService.getCount(
      id,
    ),
  };
};
getAllBySiteId.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
  query: {
    filterActive: Joi.boolean(),
    filterString: Joi.string().min(0).max(255),
    filterStatus: Joi.string().uppercase().valid(...Object.values(machineStatus), ''),
    filterProductionStatus: Joi.string().uppercase().valid(...Object.values(productionStatus), ''),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/sites' });

  const requireManagerOrAdmin = makeRequireRole(Role.MANAGER, Role.ADMINISTRATOR) ;

  const requireManagerOrAdminOrResponsible = makeRequireRole(Role.MANAGER, Role.ADMINISTRATOR, Role.RESPONSIBLE) ;

  router.use(requireAuthentication);

  router.get(
    '/overview',
    validate(getAllSitesLimited.validationScheme),
    getAllSitesLimited,
  );
  router.get(
    '/',
    validate(getAllSites.validationScheme),
    getAllSites,
  );
  router.post(
    '/', 
    requireManagerOrAdmin,
    validate(createSite.validationScheme), 
    createSite,
  );
  router.get(
    '/:id',
    validate(getSiteById.validationScheme),
    getSiteById,
  );
  router.put(
    '/:id', 
    requireManagerOrAdminOrResponsible,
    validate(updateSite.validationScheme), 
    updateSite,
  );
  router.get(
    '/:id/metric/dates',
    validate(getSiteMetricDates.validationScheme),
    getSiteMetricDates,
  );
  router.get(
    '/:id/metric',
    validate(getSiteMetric.validationScheme),
    getSiteMetric,
  );
  router.get(
    '/:id/metrics',
    validate(getSiteMetrics.validationScheme),
    getSiteMetrics,
  );

  router.get(
    '/:id/maintenances',
    validate(getMaintenancesBySiteId.validationScheme),
    getMaintenancesBySiteId,
  );

  router.get(
    '/:id/machine/allRunning',
    validate(getMachinesAllRunning.validationScheme),
    getMachinesAllRunning,
  );

  router.get(
    '/:id/machines/overview',
    validate(getAllBySiteIdLimited.validationScheme),
    getAllBySiteIdLimited,
  );

  router.get(
    '/:id/machines',
    validate(getAllBySiteId.validationScheme),
    getAllBySiteId,
  );

  router.get(
    '/:id/machines/coordinates',
    validate(getAllBySiteIdFloorPlan.validationScheme),
    getAllBySiteIdFloorPlan,
  );

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
