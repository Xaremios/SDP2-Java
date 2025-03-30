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

const checkUserId = (ctx: KoaContext<unknown, GetUserRequest>, next: Next) => {
  const { userId, roles } = ctx.state.session;
  const { id } = ctx.params;

  // You can only get our own data unless you're an admin
  if (id !== 'me' && id !== userId && !roles.includes(Role.ADMINISTRATOR)) {
    return ctx.throw(
      403,
      'You are not allowed to view this user\'s information',
      { code: 'FORBIDDEN' },
    );
  }
  return next();
};

const getAllUsers = async (ctx: KoaContext<GetAllUsersResponse>) => {
  const users = await userService.getAll();
  ctx.body = { items: users };
};

const getUserById = async (ctx: KoaContext<GetUserByIdResponse, GetUserRequest>) => {
  const user = await userService.getById(
    ctx.params.id === 'me' ? ctx.state.session.userId : ctx.params.id,
  );
  ctx.status = 200;
  ctx.body = user;
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/users' });

  const requireAdmin = makeRequireRole(Role.ADMINISTRATOR);

  router.get(
    '/',
    requireAuthentication,
    requireAdmin,
    getAllUsers,
  );
  router.get(
    '/:id',
    requireAuthentication,
    checkUserId,
    getUserById,
  );

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
