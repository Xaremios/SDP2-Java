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

// GET /users/:user_id/maintenances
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
  const requireTechnicianOrAdmin = makeRequireRole(Role.TECHNICIAN, Role.ADMINISTRATOR) ;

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
