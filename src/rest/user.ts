import type {Next} from 'koa';
import Router from '@koa/router';
import * as userService from '../service/user';
import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {GetAllUsersResponse, GetUserByIdResponse, GetUserRequest} from '../types/user';
import {makeRequireRole, requireAuthentication} from '../core/auth';
import Role from '../core/roles';
import Joi from 'joi';
import validate from '../core/validation';
import {getLogger} from '../core/logging';
import type {
  GetAllMaintenancesByResponsibleResponse,
} from '../types/maintenance';
import * as maintenanceService from '../service/maintenance';

const VALID_ROLES = Object.values(Role);

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management and operations
 */

const checkUserId = (ctx: KoaContext<unknown, GetUserRequest>, next: Next) => {
  const { userId, role } = ctx.state.session;
  const { id } = ctx.params;

  // You can only get our own data unless you're an admin
  if (id !== 'me' && id !== userId && !(role == Role.ADMINISTRATOR)) {
    return ctx.throw(
      403,
      'You are not allowed to view this user\'s information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users with optional role filter
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [ADMINISTRATOR, MANAGER, TECHNICIAN, RESPONSIBLE]
 *     responses:
 *       200:
 *         description: List of users
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllUsersResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 */
const getAllUsers = async (ctx: KoaContext<GetAllUsersResponse>) => {
  // getAllUsers can be called with param role=RESPONSIBLE or role=responsible
  // to get alle users with that role
  const { role } = ctx.query;
  const users = await userService.getAll(role as string);
  ctx.body = { items: users };
};
getAllUsers.validationScheme = {
  query: {
    role: Joi.string().uppercase().valid(...VALID_ROLES).optional(),
  },
};

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user details
 *     description: Use 'me' as ID to get current user's details
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *               format: int32
 *             - type: string
 *               enum: [me]
 *     responses:
 *       200:
 *         description: User details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetUserByIdResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       403:
 *         $ref: '#/components/responses/403Forbidden'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const getUserById = async (ctx: KoaContext<GetUserByIdResponse, GetUserRequest>) => {
  getLogger().warn(ctx.params.id);
  const user = await userService.getById(
    ctx.params.id === 'me' ? ctx.state.session.userId : ctx.params.id,
  );
  ctx.status = 200;
  ctx.body = user;
};
getUserById.validationScheme = {
  params: {
    id: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),
    ),
  },
};

/**
 * @swagger
 * /api/users/{id}/maintenances:
 *   get:
 *     summary: Get maintenance records for responsible user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *       - roles: [TECHNICIAN, ADMINISTRATOR]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           oneOf:
 *             - type: integer
 *               format: int32
 *             - type: string
 *               enum: [me]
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
 *         description: Maintenance records overview
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetAllMaintenancesByResponsibleResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       403:
 *         $ref: '#/components/responses/403Forbidden'
 */
const getMaintenancesByResponsibleId = async (
  ctx: KoaContext<GetAllMaintenancesByResponsibleResponse, 
    { id: number | 'me' }>) => {

  const { page, amount, filterString, status, filterLatest } = ctx.query;
  let userId: number;
  if (ctx.params.id === 'me') {
    userId = ctx.state.session.userId;
  } else {
    userId = parseInt(ctx.params.id.toString(), 10);
  }

  const maintenances = await maintenanceService.getAllByResponsibleId(
    userId,
    parseInt(page as string),
    parseInt(amount as string),
    status as string,
    filterLatest === 'true' ? true : false,
    filterString as string,
  );

  // Verkrijg de site_id van de machines in de maintenances
  const siteIds = new Set(maintenances.map((maintenance: any) => maintenance.Machine.site_id));

  // Als er een site is, haal dan de maintenance count op per site.
  let totalCount = 0;
  for (const siteId of siteIds) {
    totalCount += await maintenanceService.getCount(siteId);
  }

  ctx.body = {
    items: maintenances,
    totalCount,
  };
};
getMaintenancesByResponsibleId.validationScheme = {
  params: {
    id: Joi.alternatives().try(
      Joi.number().integer().positive(),
      Joi.string().valid('me'),
    ),
  },
  query: {
    filterString: Joi.string().allow('').max(255).optional(),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
    status: Joi.string().allow('').max(255).optional(),
    filterLatest: Joi.boolean(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/users' });
  const requireTechnicianOrAdmin = makeRequireRole(Role.TECHNICIAN, Role.ADMINISTRATOR);

  router.get(
    '/',
    requireAuthentication,
    validate(getAllUsers.validationScheme),
    getAllUsers,
  );
  router.get(
    '/:id',
    requireAuthentication,
    checkUserId,
    validate(getUserById.validationScheme),
    getUserById,
  );
  router.get(
    '/:id/maintenances',
    requireAuthentication,
    requireTechnicianOrAdmin,
    checkUserId,
    validate(getMaintenancesByResponsibleId.validationScheme),
    getMaintenancesByResponsibleId,
  );

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
