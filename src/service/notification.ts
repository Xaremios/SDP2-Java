import {prisma} from '../data';
import Role from '../core/roles';
import type {
  GetAllNotificationsResponse,
  GetNotificationByIdResponse,
  UpdateNotificationResponse,
} from '../types/notification';
import ServiceError from '../core/serviceError';

const NOTIFICATION_SELECT = {
  id: true,
  description: true,
  timestamp: true,
  title: true,
  read: true,
  site_id: true,
  Site: {
    select: {
      name: true,
      city: true,
      country: true,
      street: true,
      streetnumber: true,
      zipcode: true,
      responsible: true,
    },
  },
};

export const getAllNotifications = async (
  userId: number,
  role: string,
  filterString: string,
  page: number,
  amount: number,
): Promise<GetAllNotificationsResponse> => {
  const notifications = await prisma.notification.findMany({
    where: {
      ...(role.includes(Role.RESPONSIBLE)
        ? { Site: { responsible_id: userId } }
        : {}),
      OR: [
        { title: { contains: filterString } },
        { description: { contains: filterString } },
      ],
    },
    include: {
      Site: {
        select: {
          name: true,
          city: true,
          country: true,
          street: true,
          streetnumber: true,
          zipcode: true,
          responsible: true,
        },
      },
    },
    skip: (page - 1) * amount,
    take: amount,
    orderBy: {
      timestamp: 'desc',
    },
  });

  const total = await prisma.notification.count({
    where: {
      ...(role.includes(Role.RESPONSIBLE)
        ? { Site: { responsible_id: userId } }
        : {}),
      OR: [
        { title: { contains: filterString } },
        { description: { contains: filterString } },
      ],
    },
  });

  return {
    totalCount: total,
    items: notifications,
  };
};

export const getUnreadNotificationCount = async (
  userId: number,
  role: string,
): Promise<number> => {
  return prisma.notification.count({
    where: {
      read: false,
      ...(role.includes(Role.RESPONSIBLE)
        ? { Site: { responsible_id: userId } }
        : {}),
    },
  });
};

export const getById = async (id: number, userId: number, role: string): Promise<GetNotificationByIdResponse> => {
  const extraFilter = role.includes(Role.RESPONSIBLE)
    ? { Site: { responsible_id: userId } }
    : {};

  const notif = await prisma.notification.findUnique({
    where: {
      id,
      ...extraFilter,
    },
    select: NOTIFICATION_SELECT,
  });

  if(!notif) throw ServiceError.notFound('No notification with this id exists');

  return notif;
};

export const updateById = async (id: number, userId: number, role: string): Promise<UpdateNotificationResponse> => {
  const extraFilter = role.includes(Role.RESPONSIBLE)
    ? { Site: { responsible_id: userId } }
    : {};

  const notification = await prisma.notification.findFirst({
    where: {
      id,
      ...extraFilter,
    },
    include: {
      Site: {
        select: {
          responsible_id: true,
        },
      },
    },
  });

  if (!notification) {
    throw ServiceError.notFound('Notificatie niet gevonden');
  }

  const updatedNotification = await prisma.notification.update({
    where: { id },
    data: { read: true },
  });

  return updatedNotification;
};
