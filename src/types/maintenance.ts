import type {Entity, ListWithCountResponse} from './common';
import type {User} from './user';
import type {Machine} from './machine';

export interface Maintenance extends Entity {
  endtime: Date | null;
  maintenancedate: Date | null;
  reason: string | null;
  remarks: string | null;
  report: Uint8Array<ArrayBufferLike> | null;
  starttime: Date | null;
  status: string | null;
  machine_id: number | null;
  reporter_id: number | null;
  Machine?: Pick<Machine, 'code' | 'name'> | null;
  User?: Pick<User, 'firstname' | 'lastname'> | null;
}

export interface GetMaintenanceByIdResponse extends Maintenance {}
export interface GetAllMaintenancesBySiteResponse extends ListWithCountResponse<Maintenance> {}
export interface GetAllMaintenancesByResponsibleResponse extends ListWithCountResponse<Maintenance> {}
