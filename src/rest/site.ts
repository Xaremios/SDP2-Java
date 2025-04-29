import Router from '@koa/router';
import * as siteService from '../service/site';
import * as maintenanceService from '../service/maintenance';
import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import {makeRequireRole, requireAuthentication} from '../core/auth';
import Joi from 'joi';
import validate from '../core/validation';
import type {IdParams} from '../types/common';
import type {
  CreateSiteRequest,
  CreateSiteResponse,
  GetAllSitesResponse,
  GetSiteByIdResponse,
  UpdateSiteRequest,
  UpdateSiteResponse,
} from '../types/site';
import type {
  GetAllMaintenancesBySiteResponse,
} from '../types/maintenance';
import Role from '../core/roles';

const getAllSites = async (ctx: KoaContext<GetAllSitesResponse>) => {
  const { page, amount } = ctx.request.query;
  ctx.body = {
    items: await siteService.getAll(
      ctx.state.session.userId,
      ctx.state.session.role,
      parseInt(page as string),
      parseInt (amount as string),
    ),
    totalCount: await siteService.getCount(
      ctx.state.session.userId,
      ctx.state.session.role,
    ),
  };
};
getAllSites.validationScheme = {
  query: {
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
  },
};

const getSiteById = async (ctx: KoaContext<GetSiteByIdResponse, IdParams>) => {
  ctx.body = await siteService.getById(
    ctx.params.id, 
    ctx.state.session.userId,
    ctx.state.session.role,
  );
};
getSiteById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const createSite = async (ctx: KoaContext<CreateSiteResponse, void, CreateSiteRequest>) => {
  const newSite = await siteService.create({
    ...ctx.request.body,
  });

  ctx.status = 201;
  ctx.body = newSite;
};
createSite.validationScheme = {
  body: {
    name: Joi.string().min(1).max(255),
    box: Joi.string().max(255).allow(null).optional(),
    city: Joi.string().min(1).max(255),
    country: Joi.string().min(1).max(255),
    street: Joi.string().min(1).max(255),
    streetnumber: Joi.number().integer().positive(),
    zipcode: Joi.number().integer().positive(),
    responsible_id: Joi.number().integer().positive(),
  },
};

const updateSite = async (ctx: KoaContext<UpdateSiteResponse, IdParams, UpdateSiteRequest>) => {
  ctx.body = await siteService.updateById(ctx.params.id, {
    ...ctx.request.body,
  });
};
updateSite.validationScheme = {
  params: { id: Joi.number().integer().positive() },
  body: {
    name: Joi.string().min(1).max(255),
    box: Joi.string().max(255).allow(null).optional(),
    city: Joi.string().min(1).max(255),
    country: Joi.string().min(1).max(255),
    street: Joi.string().min(1).max(255),
    streetnumber: Joi.number().integer().positive(),
    zipcode: Joi.number().integer().positive(),
    responsible_id: Joi.number().integer().positive(),
  },
};

// GET /sites/:site_id/maintenances
const getMaintenancesBySiteId = async (ctx: KoaContext<GetAllMaintenancesBySiteResponse, { id: number }>) => {
  const { page, amount, filterString, status, filterLatest } = ctx.query;
  const { id } = ctx.params;

  ctx.body = {
    items: await maintenanceService.getAllBySiteId(
      id,
      parseInt(page as string),
      parseInt(amount as string),
      status as string,
      filterLatest === 'true' ? true : false,
      filterString as string,
    ),
    totalCount: await maintenanceService.getCount(
      id,
    ),
  };
};
getMaintenancesBySiteId.validationScheme = {
  params: {
    id: Joi.number().positive().required(),
  },
  query: {
    filterString: Joi.string().allow('').max(255).optional(),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
    status: Joi.string().allow('').max(255).optional(),
    filterLatest: Joi.boolean(),
  },
};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/sites' });

  const requireManagerOrAdmin = makeRequireRole(Role.MANAGER, Role.ADMINISTRATOR) ;

  router.use(requireAuthentication);

  router.get(
    '/',
    validate(getAllSites.validationScheme),
    getAllSites,
  );
  router.post(
    '/', 
    requireManagerOrAdmin,
    validate(createSite.validationScheme), 
    createSite,
  );
  router.get(
    '/:id',
    validate(getSiteById.validationScheme),
    getSiteById,
  );
  router.put(
    '/:id', 
    requireManagerOrAdmin,
    validate(updateSite.validationScheme), 
    updateSite,
  );

  router.get(
    '/:id/maintenances',
    validate(getMaintenancesBySiteId.validationScheme),
    getMaintenancesBySiteId,
  );

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
