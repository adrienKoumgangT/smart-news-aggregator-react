import type { AppRoute } from "../../../types/app.route.ts";
import NotificationPage from "../NotificationPage.tsx";


export const ROUTES_NOTIFICATION = {
    notification: '/apps/notification'
}


export const NotificationRouting = {
    pathNotification: () => ROUTES_NOTIFICATION.notification,
}


export const appRoutesNotification: AppRoute[] = [

    {
        path: ROUTES_NOTIFICATION.notification,
        requiresAuth: true,
        element: NotificationPage
    }

]
