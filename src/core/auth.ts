import type { Next } from 'koa';
import type { KoaContext } from '../types/koa';
import * as userService from '../service/user';
import config from 'config';

const AUTH_MAX_DELAY = config.get<number>('auth.maxDelay');

export const authDelay = async (_: KoaContext, next: Next) => {
  await new Promise((resolve) => {
    const delay = Math.round(Math.random() * AUTH_MAX_DELAY);
    setTimeout(resolve, delay);
  });
  return next();
};

export const requireAuthentication = async (ctx: KoaContext, next: Next) => {
  const { authorization } = ctx.headers;

  ctx.state.session = await userService.checkAndParseSession(authorization);

  return next();
};

export const makeRequireRole =
  (...userRoles: string[]) => async (ctx: KoaContext, next: Next) => {
    const { role = '' } = ctx.state.session;
    userService.checkRole(userRoles, role);
    return next();
  };

// export const makeRequireRole =
//   (...allowedRoles: string[]) => async (ctx: KoaContext, next: Next) => {
//     const { role = '' } = ctx.state.session;
//     for (const allowedRole of allowedRoles) {
//       try {
//         userService.checkRole(allowedRole, role);
//         return next();
//       } catch {
//         continue;
//       }
//     }
//   };
