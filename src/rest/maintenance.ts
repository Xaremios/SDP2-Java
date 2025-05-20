import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {
  GetMaintenanceByIdResponse,
} from '../types/maintenance';
import * as maintenanceService from '../service/maintenance';
import Joi from 'joi';
import type {IdParams} from '../types/common';
import Router from '@koa/router';
import {requireAuthentication} from '../core/auth';
import validate from '../core/validation';

/**
 * @swagger
 * tags:
 *   name: Maintenances
 *   description: Maintenance record management
 */

/**
 * @swagger
 * /api/maintenances/{id}:
 *   get:
 *     summary: Get maintenance record by ID
 *     tags: [Maintenances]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Maintenance record details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetMaintenanceByIdResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const getMaintenanceById = async (ctx: KoaContext<GetMaintenanceByIdResponse, IdParams>) => {
  ctx.body = await maintenanceService.getById(
    ctx.params.id);
};
getMaintenanceById.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/maintenances' });

  router.use(requireAuthentication);

  router.get(
    '/:id',
    validate(getMaintenanceById.validationScheme),
    getMaintenanceById,
  );

  parent.use(router.routes()).use(router.allowedMethods());
};
