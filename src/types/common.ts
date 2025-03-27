export interface Entity {
  id: bigint;
}

export interface ListResponse<T> {
  items: T[];
}

export interface IdParams {
  id: number;
}
