import type {
  CreateNotificationRequest,
  CreateNotificationResponse,
  GetAllNotificationsResponse,
  GetNotificationByIdResponse,
  GetRecentFivesNotificationsResponse,
  UpdateNotificationRequest,
  UpdateNotificationResponse,
} from '../types/notif';
import type {KoaContext, KoaRouter, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';
import * as notifsService from '../service/notif';
import Joi from 'joi';
import type {IdParams} from '../types/common';
import {requireAuthentication} from '../core/auth';
import Router from '@koa/router';
import validate from '../core/validation';

const getAllNotifs = async (ctx: KoaContext<GetAllNotificationsResponse>) => {
  const { filterString, page, amount, isRead } = ctx.query;
  ctx.body = {
    items: await notifsService.getAllNotifications(
      ctx.state.session.userId,
      ctx.state.session.role,
      filterString as string,
      parseInt(page as string),
      parseInt(amount as string),
      typeof isRead === 'string' ? (isRead === 'true' ? true : isRead === 'false' ? false : undefined) : undefined,
    ),
    totalCount: await notifsService.getCount(
      ctx.state.session.userId,
      ctx.state.session.role,
      typeof isRead === 'string' ? (isRead === 'true' ? true : isRead === 'false' ? false : undefined) : undefined,
      filterString as string | undefined,
    ),
  };
};

getAllNotifs.validationScheme = {
  query: {
    filterString: Joi.string().allow('').max(255).required(),
    page: Joi.number().integer().positive().required(),
    amount: Joi.number().integer().positive().required(),
    isRead: Joi.boolean().optional(),
  },
};

const getNotifById = async (ctx: KoaContext<GetNotificationByIdResponse, IdParams>) => {
  ctx.body = await notifsService.getById(
    ctx.params.id,
    ctx.state.session.userId,
    ctx.state.session.role,
  );
};
getNotifById.validationScheme = {
  params: {
    id: Joi.number().integer().positive(),
  },
};

const createNotif = async (ctx: KoaContext<CreateNotificationResponse, void, CreateNotificationRequest>) => {
  const newNotif = await notifsService.create({
    ...ctx.request.body,
  });
  ctx.status = 201;
  ctx.body = newNotif;
};
createNotif.validationScheme = {
  body: {
    title: Joi.string().min(1).max(255),
    description: Joi.string().min(1).max(255),
    site_id: Joi.number().integer().positive(),
  },
};

const updateNotif = async (
  ctx: KoaContext<UpdateNotificationResponse, IdParams, UpdateNotificationRequest>,
) => {
  ctx.body = await notifsService.updateById(ctx.params.id, {
    ...ctx.request.body,
  });
};
updateNotif.validationScheme = {
  params: {
    id: Joi.number().integer().positive().required(),
  },
  body: {
    isRead: Joi.boolean(),
    isNew: Joi.boolean(),
  },
};

const getUnreadNotificationCountByUserAndRole = async (ctx: KoaContext<{ count: number }>) => {
  const count = await notifsService.getUnreadNotificationCount(
    ctx.state.session.userId,
    ctx.state.session.role,
  );
  ctx.body = { count };
};
getUnreadNotificationCountByUserAndRole.validationScheme = {
};

const getRecentFiveNotifs = async (ctx: KoaContext<GetRecentFivesNotificationsResponse>) => {
  ctx.body = {
    items: await notifsService.getRecentFiveNotifications(
      ctx.state.session.userId,
      ctx.state.session.role,
    ),
  };
};
getRecentFiveNotifs.validationScheme = {};

export default (parent: KoaRouter) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({ prefix: '/notifications' });

  router.use(requireAuthentication);

  router.get(
    '/',
    validate(getAllNotifs.validationScheme),
    getAllNotifs,
  );
  router.post(
    '/',
    validate(createNotif.validationScheme),
    createNotif,
  );
  router.get(
    '/unread-count',
    validate(getUnreadNotificationCountByUserAndRole.validationScheme),
    getUnreadNotificationCountByUserAndRole,
  );
  router.get(
    '/recent-five',
    validate(getRecentFiveNotifs.validationScheme),
    getRecentFiveNotifs,
  );
  router.get(
    '/:id',
    validate(getNotifById.validationScheme),
    getNotifById,
  );
  router.put(
    '/:id',
    validate(updateNotif.validationScheme),
    updateNotif,
  );

  parent
    .use(router.routes())
    .use(router.allowedMethods());
};
