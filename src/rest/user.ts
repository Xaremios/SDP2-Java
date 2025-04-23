import type { Next } from 'koa';
import Router from '@koa/router';
import * as userService from '../service/user';
import type { ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type { KoaContext, KoaRouter } from '../types/koa';
import type {
  GetAllUsersResponse,
  GetUserByIdResponse,
  GetUserRequest,
} from '../types/user';
import { requireAuthentication, makeRequireRole } from '../core/auth';
import Role from '../core/roles';
import Joi from 'joi';
import validate from '../core/validation';
import { getLogger } from '../core/logging';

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

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/users' });

  const requireManagerOrAdmin = makeRequireRole(Role.MANAGER, Role.ADMINISTRATOR);

  router.get(
    '/',
    requireAuthentication,
    requireManagerOrAdmin,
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

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
