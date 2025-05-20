import {prisma} from '../data';
import type { Maintenance } from '@prisma/client';
import ServiceError from '../core/serviceError';
import roles from '../core/roles';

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
      site_id: true,
      Site: {
        select: {
          name: true,
        },
      },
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
  status: string,
  filterLatest: boolean,
  filterString: string,
): Promise<Maintenance[]> => {

  const site = await prisma.site.findUnique({
    where: { id: siteId },
  });
  if (!site) throw ServiceError.notFound('No site found with this ID');
  
  const idFilter = parseInt(filterString, 10);
  const isIdValid = !isNaN(idFilter);
  const threeMonthsAgo = new Date(new Date().setMonth(new Date().getMonth() - 3));

  const maintenances = await prisma.maintenance.findMany({
    where: {
      Machine: {
        site_id: siteId,
      },
      ...(filterLatest ? {} : {
        ...(status ? { status: status } : { }),
        maintenancedate: { gte: threeMonthsAgo },
      }),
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
    orderBy: { maintenancedate: 'desc' },
    skip: (page - 1) * amount,
    take: amount,
  });

  if (filterLatest) {
    const uniqueMachines = new Set();
    const latestMaintenances = maintenances.filter((maintenance) => {
      if (!uniqueMachines.has(maintenance.machine_id)) {
        uniqueMachines.add(maintenance.machine_id);
        return true;
      }
      return false;
    });

    const filtered = latestMaintenances.filter((m) => {
      const matchStatus = !status || m.status === status;
      const machineName = m.Machine?.name;
      const matchSearch = !filterString || (
        isIdValid
          ? m.id === idFilter
          : machineName && machineName.toLowerCase().includes(filterString.toLowerCase())
      );
      return matchStatus && matchSearch;
    });

    return filtered;
  }

  return maintenances;
};

export const getCount = async (siteId: number): Promise<number> => {
  const site = await prisma.site.findUnique({
    where: { id: siteId },
  });
  if (!site) throw ServiceError.notFound('No site found with this ID');
  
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

export const getLastMaintenanceByMachineId = async (id: number): Promise<Maintenance> => {
  const maintenance = await prisma.maintenance.findFirst({
    where: {
      machine_id: id,
    },
    select: MAINTENANCE_SELECT_DETAIL,
    orderBy: {
      maintenancedate: 'desc',
    },
  });

  if (!maintenance)
    throw ServiceError.notFound('No maintenance found for this machine');

  return maintenance;
};

export const getAllByResponsibleId = async (
  userId: number,
  page: number, 
  amount: number,
  status: string,
  filterLatest: boolean,
  filterString: string,
): Promise<Maintenance[]> => {

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  if (!user) throw ServiceError.notFound('No user found with this ID');
  
  const idFilter = parseInt(filterString, 10);
  const isIdValid = !isNaN(idFilter);
  const threeMonthsAgo = new Date(new Date().setMonth(new Date().getMonth() - 3));

  if (user.role === roles.ADMINISTRATOR) {
    const maintenances = await prisma.maintenance.findMany({
      where: {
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
      orderBy: { maintenancedate: 'desc' },
      skip: (page - 1) * amount,
      take: amount,
    });

    if (filterLatest) {
      const uniqueMachines = new Set();
      const latestMaintenances = maintenances.filter((maintenance) => {
        if (!uniqueMachines.has(maintenance.machine_id)) {
          uniqueMachines.add(maintenance.machine_id);
          return true;
        }
        return false;
      });

      return latestMaintenances;
    }

    return maintenances;
  }

  const maintenances = await prisma.maintenance.findMany({
    where: {
      reporter_id: userId,
      ...(filterLatest ? {} : {
        ...(status ? { status: status } : { status: 'COMPLETED' }),
        maintenancedate: { gte: threeMonthsAgo },
      }),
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
    orderBy: { maintenancedate: 'desc' },
    skip: (page - 1) * amount,
    take: amount,
  });

  if (filterLatest) {
    const uniqueMachines = new Set();
    const latestMaintenances = maintenances.filter((maintenance) => {
      if (!uniqueMachines.has(maintenance.machine_id)) {
        uniqueMachines.add(maintenance.machine_id);
        return true;
      }
      return false;
    });

    return latestMaintenances;
  }

  return maintenances;
};
