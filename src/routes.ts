import type { AppRouteType } from "./types/app.route.type.ts";
import { appRoutesNotification, ROUTES_NOTIFICATION } from "./apps/notification/routes/notification.routes.ts";
import { appRoutesAuthentication, AUTHENTICATION_ROUTES } from "./apps/authentication/routes/routes.ts";
import SettingsPage from "./apps/settings/SettingsPage.tsx";
import { appRoutesHome, ROUTES_HOME } from "./apps/home/routes/routes.ts";
import { appRoutesArticles, ROUTES_ARTICLES } from "./apps/article/routes/article.routes.ts";
import { appRoutesUsers, ROUTES_USERS } from "./apps/user/routes/user.routes.ts";
import {appRouteServers, ROUTES_SERVER} from "./apps/server/routes/server.routes.ts";

export const ROUTES = {
    // Test
    test: '/test',

    // Authentication pages
    ...AUTHENTICATION_ROUTES,

    // Main pages
    ...ROUTES_HOME,
    ...ROUTES_NOTIFICATION,
    ...ROUTES_ARTICLES,
    ...ROUTES_USERS,
    ...ROUTES_SERVER,


    // Functionality pages
    settings: '/settings',
    assistance: '/assistance',
    about: '/about',
    feedback: '/feedback',

    // Documentation pages

    // Marketing pages

    // Errors pages

};



export const appRoutes: AppRouteType[] = [

    // Authentication pages
    ...appRoutesAuthentication,

    // Core pages
    ...appRoutesHome,

    ...appRoutesNotification,

    ...appRoutesArticles,

    ...appRoutesUsers,

    ...appRouteServers,


    // Functionality pages

    {
        path: ROUTES.settings,
        requiresAuth: true,
        element: SettingsPage
    },

]


export function getUnAuthRoutes(): AppRouteType[] {
    return appRoutes.filter(appRoute => !appRoute.requiresAuth);
}


