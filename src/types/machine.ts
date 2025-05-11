import type {Entity, ListResponse, ListWithCountResponse} from './common';
import type {User} from './user';
import type {Site} from './site';

export interface Machine extends Entity {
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
  User?: Pick<User, 'id' | 'firstname' | 'lastname' | 'role'>;
  Site?: Pick<Site, 'name' | 'city' | 'country' | 'street' | 'streetnumber' | 'zipcode' | 'responsible'>;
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

export interface MachineLimited {
  name: string;
}

export interface MachineMetricData {
  machines: MachineWithMetric[];
}

export interface MachineWithMetric {
  id: number;
  name: string;
  metrics: MachineMetricWithDate[];
}

export interface MachineMetricWithDate {
  date: number;
  unitsProduced: number;
  downtimeHours: number;
}

export interface MachineUpdateInput extends MachineCreateInput {}

export interface CreateMachineRequest extends MachineCreateInput {}
export interface UpdateMachineRequest extends MachineUpdateInput {}

export interface GetAllMachinesBySiteLimitedResponse extends ListResponse<MachineLimited> {}
export interface GetAllMachinesResponse extends ListWithCountResponse<Machine> {}
export interface GetMachineByIdResponse extends Machine {}
export interface GetAllMachinesBySiteResponse extends ListWithCountResponse<Machine> {}
export interface CreateMachineResponse extends GetMachineByIdResponse {}
export interface UpdateMachineResponse extends GetMachineByIdResponse {}

export interface GetMachineMetricResponse extends MachineMetricWithDate {}
