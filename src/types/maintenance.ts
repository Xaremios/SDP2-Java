import type {Entity, ListWithCountResponse} from './common';
import type {User} from './user';
import type {Machine} from './machine';

export interface Maintenance extends Entity {
  endtime: Date | null;
  maintenancedate: Date;
  reason: string;
  remarks: string | null;
  report: Uint8Array<ArrayBufferLike> | null;
  starttime: Date;
  status: string;
  machine_id: number;
  reporter_id: number;
  Machine?: Pick<Machine, 'code' | 'name'>;
  User?: Pick<User, 'firstname' | 'lastname'>;
}

//export interface GetMaintenanceByIdResponse extends Maintenance {}
export type GetMaintenanceByIdResponse = Maintenance | null;
export interface GetAllMaintenancesBySiteResponse extends ListWithCountResponse<Maintenance> {}
export interface GetAllMaintenancesByResponsibleResponse extends ListWithCountResponse<Maintenance> {}
