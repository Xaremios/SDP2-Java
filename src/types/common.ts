export interface Entity {
  id: number;
}

export interface ListResponse<T> {
  items: T[];
}

export interface ListWithCountResponse<T> {
  items: T[];
  totalCount: number;
}

export interface IdParams {
  id: number;
}

