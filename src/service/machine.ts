import {prisma} from '../data';
import type {
  Machine,
  MachineUpdateInput,
  MachineAll,
  MachineLimited,
  MachineMetricWithDate,
  MachineMetricData,
  MachineCoordinates,
} from '../types/machine';
import ServiceError from '../core/serviceError';
import handleDBError from './_handleDBError';
import * as userService from './user';
import Role from '../core/roles';
import MachineStatus from '../core/machineStatus';
import machineMetricsDataJson from '../data/machineMetricsMockData.json';

const MACHINE_SELECT_ALL = {
  id: true,
  active: true,
  code: true,
  last_downtime: true,
  name: true,
  productinfo: true,
  productionstatus: true,
  status: true,
  site_id: true,
  technician_id: true,
  User: {
    select: {
      id: true,
      firstname: true,
      lastname: true,
    },
  },
  Site: {
    select: {
      id: true,
      name: true,
    },
  },
};

const MACHINE_SELECT_LIMITED = {
  id: true,
  name: true,
};

const MACHINE_SELECT_LIMITED_FLOORPLAN = {
  id: true,
  name: true,
  x: true,
  y: true,
  status: true,
  productionstatus: true,
};

const MACHINE_SELECT = {
  id: true,
  active: true,
  code: true,
  image: true,
  image_name: true,
  last_downtime: true,
  name: true,
  productinfo: true,
  productionstatus: true,
  status: true,
  site_id: true,
  technician_id: true,
  User: {
    select: {
      id: true,
      firstname: true,
      lastname: true,
      role: true,
    },
  },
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

export const getAllBySiteIdLimited = async (
  siteId: number,
): Promise<MachineLimited[]> => {
  const results = await prisma.machine.findMany({
    where: {
      site_id: siteId,
    },
    select: MACHINE_SELECT_LIMITED,
  });

  return results as MachineLimited[];
};

export const getAllBySiteId = async (
  siteId: number,
  filterActive: boolean,
  filterString: string,
  filterStatus: string,
  filterProductionStatus: string,
  page: number,
  amount: number,
): Promise<MachineAll[]> => {
  return prisma.machine.findMany({
    where: {
      site_id: siteId,
      active: filterActive,
      ...(filterStatus != '' ? {status: filterStatus} : {}),
      ...(filterProductionStatus != '' ? {productionstatus: filterProductionStatus} : {}),
      OR: [
        {
          code: {
            contains: filterString,
          },
        },
        {
          name: {
            contains: filterString,
          },
        },
      ],
    },
    select: MACHINE_SELECT_ALL,
    skip: (page - 1) * amount,
    take: amount,
  });
};

export const getCount = async (siteId: number): Promise<number> => {
  return prisma.machine.count({
    where: {
      site_id: siteId,
    },
  });
};

export const getById = async (id: number, userId: number, role: string): Promise<Machine> => {
  const extraFilter = role.includes(Role.RESPONSIBLE)
    ? { Site: { responsible_id: userId } }
    : {};

  const machine = await prisma.machine.findUnique({
    where: {
      id,
      ...extraFilter,
    },
    select: MACHINE_SELECT,
  });

  if (!machine) {
    throw ServiceError.notFound('No machine with this id exists');
  }

  return machine;
};

export const updateById = async (
  id: number,
  {
    name,
    code,
    image,
    image_name,
    last_downtime,
    productinfo,
    productionstatus,
    status,
    active,
    site_id,
    technician_id,
  }: MachineUpdateInput,
): Promise<Machine> => {
  try {
    if (technician_id) {
      await userService.checkUserExists(technician_id);
    }

    return await prisma.machine.update({
      where: { id },
      data: {
        name,
        code,
        image,
        image_name,
        last_downtime,
        productinfo,
        productionstatus,
        status,
        active,
        site_id,
        technician_id,
      },
      select: MACHINE_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const getMachinesAllRunning = async (siteId: number): Promise<boolean> => {
  const machines = await prisma.machine.findMany({
    where: {
      site_id: siteId,
      active: true,
    },
    select: {
      status: true,
    },
  });

  return machines.every((machine) => machine.status === MachineStatus.RUNNING);
};

export function getMachineMetrics(id: number): MachineMetricWithDate[]|undefined {
  const machineMetricData: MachineMetricData = machineMetricsDataJson;

  const machine = machineMetricData.machines.find((machine) => machine.id === id);
  return machine?.metrics;
};

export const getAllBySiteIdFloorPlan = async (
  siteId: number,
): Promise<MachineCoordinates[]> => {
  const results = await prisma.machine.findMany({
    where: {
      site_id: siteId,
      active: true,
    },
    select: MACHINE_SELECT_LIMITED_FLOORPLAN,
  });

  return results as MachineCoordinates[];
};
