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

// GET /machines/:id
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

// PUT /machines/:id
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

// GET /machines/:id/maintenances/lastMaintenance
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
