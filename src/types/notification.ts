import type {Entity, ListWithCountResponse} from './common';
import type {Site} from './site';

export interface Notification extends Entity {
  description: string;
  timestamp: Date;
  title: string;
  read: boolean;
  site_id: number;
  Site?: Pick<Site, 'name' | 'city' | 'country' | 'street' | 'streetnumber' | 'zipcode' | 'responsible'>;
}

export interface NotificationCreateInput {
  description: string;
  timestamp: Date;
  title: string;
  read: boolean;
  site_id: number;
}

export interface NotificationUpdateInput extends NotificationCreateInput {}

export interface CreateNotificationRequest extends NotificationCreateInput {}
export interface UpdateNotificationRequest extends NotificationUpdateInput {}

export interface GetAllNotificationsResponse extends ListWithCountResponse<Notification> {}
export interface GetNotificationByIdResponse extends Notification {}
export interface CreateNotificationResponse extends GetNotificationByIdResponse {}
export interface UpdateNotificationResponse extends GetNotificationByIdResponse {}
