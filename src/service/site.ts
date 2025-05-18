import {prisma} from '../data';
import type {Site, SiteCreateInput, SiteMetric, SiteMetricData, SiteUpdateInput, SiteLimited} from '../types/site';
import ServiceError from '../core/serviceError';
import Role from '../core/roles';
import * as userService from './user';
import handleDBError from './_handleDBError';
import siteMetricsDatajson from '../data/sitesMetricsMockData.json';

const SITE_SELECT = {
  id: true,
  active: true,
  name: true,
  box: true,
  city: true,
  country: true,
  street: true,
  streetnumber: true,
  zipcode: true,
  responsible: {
    select: {
      id: true,
      firstname: true,
      lastname: true,
      role: true,
    },
  },
};

const SITE_SELECT_LIMITED = {
  id: true,
  name: true,
};

export const getAllSitesLimited = async (userId: number, role: string): Promise<SiteLimited[]> => {
  
  if (!role)
    throw ServiceError.notFound('No similar role found');

  if (role.includes(Role.RESPONSIBLE)) {
    return prisma.site.findMany({
      where: {
        responsible_id: userId,
      },
      select: SITE_SELECT_LIMITED,
    });
  }

  if (role.includes(Role.MANAGER) || role.includes(Role.ADMINISTRATOR)) {
    return prisma.site.findMany({
      select: SITE_SELECT_LIMITED,
    });
  }

  if (role.includes(Role.TECHNICIAN)) {
    const machines = await prisma.machine.findMany({
      where: { technician_id: userId },
      select: { site_id: true },
    });
    
    const siteIds = [
      ...new Set(
        machines
          .map((m) => m.site_id)
          .filter((id): id is number => id !== null),
      ),
    ];

    return prisma.site.findMany({
      where: { id: { in: siteIds } },
      select: SITE_SELECT_LIMITED,
    });
  }

  return [];
};

export const getAll = async (
  userId: number,
  role: string,
  filterActive: boolean,
  filterString: string,
  page: number,
  amount: number,
): Promise<Site[]> => {
  return prisma.site.findMany({
    // responsible can only see own sites, else see all sites
    where: {
      ...(role.includes(Role.RESPONSIBLE) ? {responsible_id: userId} : {}),
      active: filterActive,
      OR: [
        {
          box: {
            contains: filterString,
          },
        },
        {
          city: {
            contains: filterString,
          },
        },
        {
          country: {
            contains: filterString,
          },
        },
        {
          name: {
            contains: filterString,
          },
        },
        {
          street: {
            contains: filterString,
          },
        },
        {
          responsible: {
            firstname: {
              contains: filterString,
            },
          },
        },
        {
          responsible: {
            lastname: {
              contains: filterString,
            },
          },
        },
      ],
    },
    select: SITE_SELECT,
    skip: (page - 1) * amount,
    take: amount,
  });
};

export const getCount = async (userId: number, role: string): Promise<number> => {
  return prisma.site.count({
    where: role.includes(Role.RESPONSIBLE) ? {responsible_id: userId} : {},
  });
};

export const getById = async (id: number, userId: number, role: string): Promise<Site> => {
  const extraFilter = role.includes(Role.RESPONSIBLE) ? { responsible_id: userId } : {};

  const site = await prisma.site.findUnique({
    where: {
      id,
      ...extraFilter,
    },
    select: SITE_SELECT,
  });

  if (!site) {
    throw ServiceError.notFound('No site with this id exists');
  }

  return site;
};

export const create = async ({
  name,
  box,
  city,
  country,
  street,
  streetnumber,
  zipcode,
  responsible_id,
}: SiteCreateInput): Promise<Site> => {
  try {
    await checkSiteNameExists(name);
    await userService.checkUserExists(responsible_id);

    return await prisma.site.create({
      data: {
        name,
        box,
        city,
        country,
        street,
        streetnumber,
        zipcode,
        responsible_id,
      },
      select: SITE_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

export const updateById = async (id: number, {
  name,
  box,
  city,
  country,
  street,
  streetnumber,
  zipcode,
  responsible_id,
}: SiteUpdateInput): Promise<Site> => {
  try {
    await checkSiteNameExists(name, id);
    await userService.checkUserExists(responsible_id);

    return await prisma.site.update({
      where: { id },
      data: {
        name,
        box,
        city,
        country,
        street,
        streetnumber,
        zipcode,
        responsible_id,
      },
      select: SITE_SELECT,
    });
  } catch (error) {
    throw handleDBError(error);
  }
};

const checkSiteNameExists = async (name: string, currentSiteId?: number) => {
  const where: any = { name };

  if (currentSiteId !== undefined) {
    where.NOT = { id: currentSiteId };
  }

  const count = await prisma.site.count({ where });

  if (count !== 0) {
    throw ServiceError.notFound('Site with this name already exists');
  }
};

export function getSiteMetricDates(id: number): number[] {
  const siteMetricData: SiteMetricData = siteMetricsDatajson;

  const site = siteMetricData.sites.find((site) => site.id === id);

  return site ? site.metrics.map((metric) => metric.date) : [];
}

export function getSiteMetrics(id: number): SiteMetric[]|undefined {
  const siteMetricData: SiteMetricData = siteMetricsDatajson;

  const site = siteMetricData.sites.find((site) => site.id === id);
  return site?.metrics;
}

export function getSiteMetricsByDateRange(id: number, startDate: number, endDate: number): SiteMetric[] {
  const metrics = getSiteMetrics(id);
  
  if (!metrics) {
    return [];
  }
  
  const startDateObj = new Date(startDate);
  const endDateObj = new Date(endDate);
  
  return metrics.filter((metric) => {
    return isDateInRange(new Date(metric.date), startDateObj, endDateObj);
  });
}

function isDateInRange(date: Date, startDate: Date, endDate: Date): boolean {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  
  const s = new Date(startDate);
  s.setHours(0, 0, 0, 0);
  
  const e = new Date(endDate);
  e.setHours(0, 0, 0, 0);
  
  // Compare only the dates themselves i.e. ignoring the time
  return d >= s && d <= e;
}

export function getSiteMetric(id: number, dateString: string): SiteMetric|undefined {
  const metrics = getSiteMetrics(id);
  const queryDate = new Date(Number.parseInt(dateString));

  return metrics?.find((metric) => isSameDay(metric.date, queryDate));
}

function isSameDay(unixTimestamp: number, date: Date): boolean {
  const unixDate = new Date(unixTimestamp);
  return (
    unixDate.getFullYear() === date.getFullYear() &&
        unixDate.getMonth() === date.getMonth() &&
        unixDate.getDate() === date.getDate()
  );
}
