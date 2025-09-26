import type { AppRouteType } from "../../../types/app.route.type.ts";
import NotificationPage from "../NotificationPage.tsx";


export const ROUTES_NOTIFICATION = {
    notification: '/apps/notification'
}


export const NotificationRouting = {
    pathNotification: () => ROUTES_NOTIFICATION.notification,
}


export const appRoutesNotification: AppRouteType[] = [

    {
        path: ROUTES_NOTIFICATION.notification,
        requiresAuth: true,
        element: NotificationPage
    }

]
