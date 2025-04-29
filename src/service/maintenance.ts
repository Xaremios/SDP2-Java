import {prisma} from '../data';
import type { Maintenance } from '@prisma/client';
import ServiceError from '../core/serviceError';

const MAINTENANCE_SELECT = {
  id: true,
  endtime: true,
  maintenancedate: true,
  reason: true,
  remarks: true,
  report: true,
  starttime: true,
  status: true,
  machine_id: true,
  reporter_id: true,
  Machine: {
    select: {
      code: true,
      name: true,
    },
  },
  User: {
    select: {
      firstname: true,
      lastname: true,
    },
  },
};

export const getAllBySiteId = async (
  siteId: number, 
  page: number, 
  amount: number,
): Promise<Maintenance[]> => {
  return prisma.maintenance.findMany({
    where: {
      Machine: {
        site_id: siteId,
      },
    },
    select: MAINTENANCE_SELECT,
    skip: (page - 1) * amount,
    take: amount,
    orderBy: {
      maintenancedate: 'desc',
    },
  });
};

export const getById = async (id: number): Promise<Maintenance> => {
  const maintenance = await prisma.maintenance.findUnique({
    where: {
      id,
    },
    select: MAINTENANCE_SELECT,
  });

  if (!maintenance)
    throw ServiceError.notFound('No maintenance with this id exists');

  return maintenance;
};

export const getCount = async (siteId: number): Promise<number> => {
  return prisma.maintenance.count({
    where: {
      Machine: {
        site_id: siteId,
      },
    },
  });
};
