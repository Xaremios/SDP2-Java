import type {GetAllNotificationsResponse, GetNotificationByIdResponse} from '../types/notif';
import type {KoaContext} from '../types/koa';
import * as notifsService from '../service/notif';
import Joi from 'joi';
import type {IdParams} from '../types/common';

const getAllNotifs = async (ctx: KoaContext<GetAllNotificationsResponse>) => {
  const { filterString, page, amount } = ctx.query;
  ctx.body = {
    items: await notifsService.getAllNotifications(
      ctx.state.session.userId,
      ctx.state.session.role,
      filterString as string,
      parseInt(page as string),
      parseInt(amount as string),
    ),
    totalCount: await notifsService.getCount(
      ctx.state.session.userId,
      ctx.state.session.role,
    ),
  };
};
getAllNotifs.validateScheme = {
  query: {
    filterString: Joi.string().min(0).max(255),
    page: Joi.number().integer().positive(),
    amount: Joi.number().integer().positive(),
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

