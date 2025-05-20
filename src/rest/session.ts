import Router from '@koa/router';
import * as userService from '../service/user';
import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {LoginRequest, LoginResponse} from '../types/user';
import {authDelay} from '../core/auth';
import Joi from 'joi';
import validate from '../core/validation';

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User session management
 */

/**
 * @swagger
 * /api/sessions:
 *   post:
 *     summary: Authenticate user
 *     description: Creates a new session and returns JWT token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Authentication successful
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/LoginResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Invalid email or password"
 */
const login = async (ctx: KoaContext<LoginResponse, void, LoginRequest>) => {
  const { email, password } = ctx.request.body;
  const token = await userService.login(email, password);

  ctx.status = 200;
  ctx.body = { token };
};
login.validationScheme = {
  body: {
    email: Joi.string().email(),
    password: Joi.string(),
  },
};

export default function installSessionRouter(parent: KoaRouter) {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({
    prefix: '/sessions',
  });

  router.post('/',
    authDelay,
    validate(login.validationScheme),
    login);

  parent.use(router.routes()).use(router.allowedMethods());
}
