import {prisma} from '../data';
import Role from '../core/roles';
import type {
  GetNotificationByIdResponse,
  Notif,
  NotificationCreateInput,
  UpdateNotificationResponse,
} from '../types/notif';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';

const NOTIFICATION_SELECT = {
  id: true,
  description: true,
  timestamp: true,
  title: true,
  isRead: true,
  isNew: true,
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
): Promise<Notif[]> => {
  return  prisma.notification.findMany({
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
};

export const getCount = async (userId: number, role: string): Promise<number> => {
  return prisma.notification.count({
    where: role.includes(Role.RESPONSIBLE) ? { Site: {responsible_id: userId}} : {},
  });
};

export const getUnreadNotificationCount = async (
  userId: number,
  role: string,
): Promise<number> => {
  return prisma.notification.count({
    where: {
      isRead: false,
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

export const updateById = async (id: number, { isRead }: { isRead: boolean }): Promise<UpdateNotificationResponse> => {
  try {
    const notification = await prisma.notification.findFirst({
      where: { id },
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
      data: {
        isRead: isRead,
      },
    });

    return updatedNotification;
  } catch (error) {
    throw handleDBError(error);
  }
};

export const create = async ({
  description,
  timestamp,
  title,
  isRead,
  isNew,
  site_id,
}: NotificationCreateInput): Promise<Notif> => {
  try {
    return await prisma.notification.create({
      data: {
        description,
        timestamp,
        title,
        isRead,
        isNew,
        site_id,
      },
      select: NOTIFICATION_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};
