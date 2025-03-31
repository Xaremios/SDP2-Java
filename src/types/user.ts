import type { Entity, ListResponse } from './common';

export interface User extends Entity {
  active: boolean;
  dob: Date;
  email: string;
  firstname: string;
  lastname: string;
  password: string;
  role: string;
  phone: string | null;
  box: string | null;
  city: string;
  country: string;
  street: string;
  streetnumber: number;
  zipcode: number;
  site_id: number | null;
}

export interface UserCreateInput {
  active: boolean;
  dob: Date;
  email: string;
  firstname: string;
  lastname: string;
  password: string;
  role: string;
  phone: string | null;
  box: string | null;
  city: string;
  country: string;
  street: string;
  streetnumber: number;
  zipcode: number;
  site_id: number | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

export interface PublicUser extends Pick<User, 'id' | 'firstname' | 'lastname' | 'email' | 'dob' | 'phone' | 'active'
  | 'box' | 'city' | 'country' | 'role' | 'street'| 'streetnumber' | 'zipcode' | 'site_id'> {}

export interface UserUpdateInput
  extends Pick<UserCreateInput, 'firstname' | 'lastname' | 'email' | 'dob' | 'phone' | 'active'
  | 'box' | 'city' | 'country' | 'role' | 'street'| 'streetnumber' | 'zipcode' | 'site_id'> {}

export interface GetUserRequest {
  id: number | 'me';
}

export interface GetAllUsersResponse extends ListResponse<PublicUser> {}
export interface GetUserByIdResponse extends PublicUser {}
