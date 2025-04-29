import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import type {
  GetAllMaintenancesBySiteResponse,
  GetMaintenanceByIdResponse,
} from '../types/maintenance';
import * as maintenanceService from '../service/maintenance';
import Joi from 'joi';
import type {IdParams} from '../types/common';
import Router from '@koa/router';
import {requireAuthentication} from '../core/auth';
import validate from '../core/validation';

// GET /maintenances/sites/:site_id
const getAllBySiteId = async (ctx: KoaContext<GetAllMaintenancesBySiteResponse, { site_id: number }>) => {
  const { page, amount, filterString, status, filterLatest } = ctx.query;
  const { site_id } = ctx.params;

  ctx.body = {
    items: await maintenanceService.getAllBySiteId(
      site_id,
      parseInt(page as string),
      parseInt(amount as string),
      status as string,
      filterLatest === 'true' ? true : false,
      filterString as string,
    ),
    totalCount: await maintenanceService.getCount(
      site_id,
    ),
  };
};
getAllBySiteId.validationScheme = {
  params: {
    site_id: Joi.number().positive().required(),
  },
  query: {
    filterString: Joi.string().min(1).max(255).optional(),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
    status: Joi.string().max(255).optional(),
    filterLatest: Joi.boolean(),
  },
};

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

  router.get(
    '/sites/:site_id',
    validate(getAllBySiteId.validationScheme),
    getAllBySiteId,
  );

  parent.use(router.routes()).use(router.allowedMethods());
};
