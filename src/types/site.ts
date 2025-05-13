import type { Entity, ListWithCountResponse } from './common';
import type { User } from './user';
import type { ListResponse } from './common';

export interface Site extends Entity {
  active: boolean;
  name: string;
  box: string | null;
  city: string;
  country: string;
  street: string;
  streetnumber: number;
  zipcode: number;
  responsible: Pick<User, 'id' | 'firstname' | 'lastname' | 'role'> | null;
}

export interface SiteCreateInput {
  name: string;
  box: string | null;
  city: string;
  country: string;
  street: string;
  streetnumber: number;
  zipcode: number;
  responsible_id: number;
}

export interface SiteMetricData {
  sites: SiteWithMetric[];
}

export interface SiteWithMetric {
  id: number;
  name: string;
  metrics: SiteMetric[];
}

export interface SiteMetric {
  date: number; // Unix timestamp in milliseconds
  scrap: number;
  scrapPercentageChange: number;
  machines: MachineMetric[];
}

export interface MachineMetric {
  id: number;
  unitsProduced: number;
  downtimeHours: number;
}

export interface SiteLimited {
  name: string;
}

export interface SiteUpdateInput extends SiteCreateInput {}

export interface CreateSiteRequest extends SiteCreateInput {}
export interface UpdateSiteRequest extends SiteUpdateInput {}

export interface GetAllSitesLimitedResponse extends ListResponse<SiteLimited> {}
export interface GetAllSitesResponse extends ListWithCountResponse<Site> {}
export interface GetSiteByIdResponse extends Site {}
export interface GetSiteMetricResponse extends SiteMetric {}
export interface GetSiteMetricsResponse extends Array<SiteMetric> {}
export interface CreateSiteResponse extends GetSiteByIdResponse {}
export interface UpdateSiteResponse extends GetSiteByIdResponse {}
