import type {Entity, ListWithCountResponse} from './common';
import type {User} from './user';
import type {Site} from './site';

export interface Machine extends Entity {
  active: boolean | null;
  code: string | null;
  image: Uint8Array<ArrayBufferLike> | null;
  image_name: string | null;
  last_downtime: Date | null;
  name: string | null;
  productinfo: string | null;
  productionstatus: string | null;
  status: string | null;
  site_id: number | null;
  technician_id: number | null;
  User?: Pick<User, 'id' | 'firstname' | 'lastname' | 'role'> | null;
  Site?: Pick<Site, 'name' | 'city' | 'country' | 'street' | 'streetnumber' | 'zipcode' | 'responsible'> | null;
}

export interface MachineCreateInput {
  active: boolean;
  code: string;
  image: Uint8Array<ArrayBufferLike> | null;
  image_name: string | null;
  last_downtime: Date | null;
  name: string;
  productinfo: string;
  productionstatus: string;
  status: string;
  site_id: number;
  technician_id: number;
}

export interface MachineUpdateInput extends MachineCreateInput {}

export interface CreateMachineRequest extends MachineCreateInput {}
export interface UpdateMachineRequest extends MachineUpdateInput {}

export interface GetAllMachinesResponse extends ListWithCountResponse<Machine> {}
export interface GetMachineByIdResponse extends Machine {}
export interface GetAllMachinesBySiteResponse extends ListWithCountResponse<Machine> {}
export interface CreateMachineResponse extends GetMachineByIdResponse {}
export interface UpdateMachineResponse extends GetMachineByIdResponse {}
