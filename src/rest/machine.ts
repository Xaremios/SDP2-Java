import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {
  GetMachineByIdResponse,
  GetMachineMetricResponse,
  UpdateMachineRequest,
  UpdateMachineResponse,
} from '../types/machine';
import type {
  GetMaintenanceByIdResponse,
} from '../types/maintenance';
import * as machineService from '../service/machine';
import * as maintenanceService from '../service/maintenance';
import Joi from 'joi';
import type {IdParams} from '../types/common';
import Router from '@koa/router';
import {requireAuthentication} from '../core/auth';
import validate from '../core/validation';

/**
 * @swagger
 * tags:
 *   name: Machines
 *   description: Machine management and operations
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     MachineMetricWithDate:
 *       type: object
 *       properties:
 *         date:
 *           type: number
 *           description: Unix timestamp in milliseconds
 *         unitsProduced:
 *           type: number
 *         downtimeHours:
 *           type: number
 *     UpdateMachineRequest:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *           minLength: 1
 *           maxLength: 255
 *         code:
 *           type: string
 *           maxLength: 255
 *         image:
 *           type: string
 *           format: byte
 *           nullable: true
 *         image_name:
 *           type: string
 *           maxLength: 255
 *           nullable: true
 *         last_downtime:
 *           type: string
 *           format: date-time
 *           nullable: true
 *         productinfo:
 *           type: string
 *           maxLength: 255
 *         productionstatus:
 *           type: string
 *           maxLength: 255
 *         status:
 *           type: string
 *           maxLength: 255
 *         active:
 *           type: boolean
 *         technician_id:
 *           type: integer
 *           format: int32
 *         site_id:
 *           type: integer
 *           format: int32
 */

/**
 * @swagger
 * /api/machines/{id}:
 *   get:
 *     summary: Get machine details by ID
 *     tags: [Machines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Machine details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetMachineByIdResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const getMachineById = async (ctx: KoaContext<GetMachineByIdResponse, IdParams>) => {
  ctx.body = await machineService.getById(
    ctx.params.id,
    ctx.state.session.userId,
    ctx.state.session.role);
};
getMachineById.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
};

/**
 * @swagger
 * /api/machines/{id}:
 *   put:
 *     summary: Update machine details
 *     tags: [Machines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMachineRequest'
 *     responses:
 *       200:
 *         description: Updated machine details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/UpdateMachineResponse'
 *       400:
 *         $ref: '#/components/responses/400BadRequest'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const updateMachine = async (ctx: KoaContext<UpdateMachineResponse, IdParams, UpdateMachineRequest>) => {
  ctx.body = await machineService.updateById(ctx.params.id, {
    ...ctx.request.body,
  });
};
updateMachine.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string().min(1).max(255).optional(),
    code: Joi.string().max(255).optional(),
    image: Joi.any().allow(null).optional(),
    image_name: Joi.string().max(255).allow(null).optional(),
    last_downtime: Joi.date().allow(null).optional(),
    productinfo: Joi.string().max(255).optional(),
    productionstatus: Joi.string().max(255).optional(),
    status: Joi.string().max(255).optional(),
    active: Joi.boolean().optional(),
    technician_id: Joi.number().integer().positive().optional(),
    site_id: Joi.number().integer().positive().optional(),
  },
};

/**
 * @swagger
 * /api/machines/{id}/maintenances/lastMaintenance:
 *   get:
 *     summary: Get last maintenance record for a machine
 *     tags: [Machines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Last maintenance details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/GetMaintenanceByIdResponse'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         $ref: '#/components/responses/404NotFound'
 */
const getLastMaintenanceByMachineId = async (ctx: KoaContext<GetMaintenanceByIdResponse, IdParams>) => {
  ctx.body = await maintenanceService.getLastMaintenanceByMachineId(
    ctx.params.id,
  );
};
getLastMaintenanceByMachineId.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
};

/**
 * @swagger
 * /api/machines/{id}/metrics:
 *   get:
 *     summary: Get production metrics for a machine
 *     tags: [Machines]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/idParam'
 *     responses:
 *       200:
 *         description: Machine metrics data
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/MachineMetricWithDate'
 *       401:
 *         $ref: '#/components/responses/401Unauthorized'
 *       404:
 *         description: Metrics not found for machine
 */
const getMachineMetrics = (ctx: KoaContext<GetMachineMetricResponse[], IdParams>) => {
  const metric = machineService.getMachineMetrics(ctx.params.id);

  if (metric === undefined) {
    ctx.throw(404, `Machine metrics not found for site ID ${ctx.params.id}.`);
  }

  ctx.body = metric;
};
getMachineMetrics.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/machines' });

  router.use(requireAuthentication);

  router.get(
    '/:id',
    validate(getMachineById.validationScheme),
    getMachineById,
  );

  router.put(
    '/:id',
    validate(updateMachine.validationScheme),
    updateMachine,
  );

  router.get(
    '/:id/maintenances/lastMaintenance',
    validate(getLastMaintenanceByMachineId.validationScheme),
    getLastMaintenanceByMachineId,
  );

  router.get(
    '/:id/metrics',
    validate(getMachineMetrics.validationScheme),
    getMachineMetrics,
  );

  parent.use(router.routes()).use(router.allowedMethods());
};
