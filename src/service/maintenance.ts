import {prisma} from '../data';
import type { Maintenance } from '@prisma/client';
import ServiceError from '../core/serviceError';

const MAINTENANCE_SELECT = {
  id: true,
  endtime: false,
  maintenancedate: true,
  reason: false,
  remarks: false,
  report: false,
  starttime: false,
  status: true,
  machine_id: true,
  reporter_id: true,
  Machine: {
    select: {
      code: true,
      name: true,
      site_id: true,
    },
  },
  User: {
    select: {
      firstname: true,
      lastname: true,
    },
  },
};

const MAINTENANCE_SELECT_DETAIL = {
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
  filterString: string,
  status: string,
): Promise<Maintenance[]> => {
  
  const idFilter = parseInt(filterString, 10);
  const isIdValid = !isNaN(idFilter);

  return prisma.maintenance.findMany({
    where: {
      Machine: {
        site_id: siteId,
      },
      ...(status ? { status: status } : {}),
      OR: [
        ...(isIdValid ? [{ id: idFilter }] : []),
        {
          Machine: {
            name: {
              contains: filterString,
            },
          },
        },
      ],
    },
    select: MAINTENANCE_SELECT,
    skip: (page - 1) * amount,
    take: amount,
  });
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

export const getById = async (id: number): Promise<Maintenance> => {
  const maintenance = await prisma.maintenance.findUnique({
    where: {
      id,
    },
    select: MAINTENANCE_SELECT_DETAIL,
  });

  if (!maintenance)
    throw ServiceError.notFound('No maintenance with this id exists');

  return maintenance;
};
