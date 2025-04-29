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
      //site_id: true,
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
  filterString: string,
): Promise<Maintenance[]> => {
  
  const idFilter = parseInt(filterString, 10);
  const isIdValid = !isNaN(idFilter);

  return prisma.maintenance.findMany({
    where: {
      Machine: {
        site_id: siteId,
      },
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
