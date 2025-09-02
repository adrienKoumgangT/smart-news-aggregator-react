import API from "../../../api/axios.ts";
import type {NotificationType} from "../types/notification.type.ts";


const resourceUrl = "/notification";


export const NotificationService = {
    getNotifications: () => API.get<NotificationType[]>(`${resourceUrl}`),
    getNotificationsLatest: () => API.get<NotificationType[]>(`${resourceUrl}/latest`),
}

