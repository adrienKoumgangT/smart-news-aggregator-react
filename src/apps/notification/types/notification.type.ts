import type {AuthorView} from "../../../types/author.type.ts";


export interface NotificationData {
    idData?: string;
}


export interface NotificationType {
    idNotification: string;

    title: string;
    message: string;

    author: AuthorView;

    createdAt: string;

    read: boolean;

    type: string;
    data?: NotificationData;
}
