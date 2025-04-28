import type { Entity, ListWithCountResponse } from './common';
import type { User } from './user';

export interface Site extends Entity {
  active: boolean;
  name: string;
  box: string | null;
  city: string;
  country: string;
  street: string;
  streetnumber: number;
  zipcode: number;
  responsible: Pick<User, 'id' | 'firstname' | 'lastname' | 'role'>;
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

export interface SiteUpdateInput extends SiteCreateInput {}

export interface CreateSiteRequest extends SiteCreateInput {}
export interface UpdateSiteRequest extends SiteUpdateInput {}

export interface GetAllSitesResponse extends ListWithCountResponse<Site> {}
export interface GetSiteByIdResponse extends Site {}
export interface CreateSiteResponse extends GetSiteByIdResponse {}
export interface UpdateSiteResponse extends GetSiteByIdResponse {}
