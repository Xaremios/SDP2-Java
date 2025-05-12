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

export interface MachineAll extends Entity {
  active: boolean;
  code: string;
  last_downtime: Date | null;
  name: string;
  productinfo: string;
  productionstatus: string;
  status: string;
  site_id: number;
  technician_id: number;
  User?: Pick<User, 'id' | 'firstname' | 'lastname'>;
  Site?: Pick<Site, 'id' | 'name'>;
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

export interface MachineCoordinates {
  name: string;
  x: number | null;
  y: number | null;
  productionstatus: string;
  status: string;
}

export interface MachineUpdateInput extends MachineCreateInput {}

export interface CreateMachineRequest extends MachineCreateInput {}
export interface UpdateMachineRequest extends MachineUpdateInput {}

export interface GetAllMachinesBySiteLimitedResponse extends ListResponse<MachineLimited> {}
export interface GetAllMachinesBySiteCoordinatesResponse extends ListResponse<MachineCoordinates> {}
export interface GetAllMachinesResponse extends ListWithCountResponse<Machine> {}
export interface GetMachineByIdResponse extends Machine {}
export interface GetAllMachinesBySiteResponse extends ListWithCountResponse<MachineAll> {}
export interface CreateMachineResponse extends GetMachineByIdResponse {}
export interface UpdateMachineResponse extends GetMachineByIdResponse {}

export interface GetMachineMetricResponse extends MachineMetricWithDate {}
