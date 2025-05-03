import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {
  /*GetAllMaintenancesBySiteResponse,*/
  GetMaintenanceByIdResponse,
} from '../types/maintenance';
import * as maintenanceService from '../service/maintenance';
import Joi from 'joi';
import type {IdParams} from '../types/common';
import Router from '@koa/router';
import {requireAuthentication} from '../core/auth';
import validate from '../core/validation';

// GET /maintenances/:id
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
