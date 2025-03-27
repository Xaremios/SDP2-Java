import Router from '@koa/router';
import * as userService from '../service/user';
import type {
  KoaContext,
  KoaRouter,
  ShopfloorAppState,
  ShopfloorAppContext,
} from '../types/koa';
import type { LoginResponse, LoginRequest } from '../types/user';
import { authDelay } from '../core/auth';

const login = async (ctx: KoaContext<LoginResponse, void, LoginRequest>) => {
  const { email, password } = ctx.request.body;
  const token = await userService.login(email, password);

  ctx.status = 200;
  ctx.body = { token };
};

export default function installSessionRouter(parent: KoaRouter) {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({
    prefix: '/sessions',
  });

  router.post('/', authDelay, login);

  parent.use(router.routes()).use(router.allowedMethods());
}
