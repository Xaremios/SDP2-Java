import type {Entity, ListResponse, ListWithCountResponse} from './common';
import type {Site} from './site';

export interface Notif extends Entity {
  description: string;
  timestamp: Date;
  title: string;
  isRead: boolean;
  isNew: boolean;
  site_id: number;
  Site?: Pick<Site, 'name' | 'city' | 'country' | 'street' | 'streetnumber' | 'zipcode'> | null;
}

export interface NotificationCreateInput {
  description: string;
  timestamp: Date;
  title: string;
  isRead: boolean;
  isNew: boolean;
  site_id: number;
}

export interface NotificationUpdateInput extends NotificationCreateInput {}

export interface CreateNotificationRequest extends NotificationCreateInput {}
export interface UpdateNotificationRequest extends NotificationUpdateInput {}

export interface GetAllNotificationsResponse extends ListWithCountResponse<Notif> {}
export interface GetNotificationByIdResponse extends Notif {}
export interface CreateNotificationResponse extends GetNotificationByIdResponse {}
export interface UpdateNotificationResponse extends GetNotificationByIdResponse {}
export interface GetRecentFivesNotificationsResponse extends ListResponse<Notif> {}
