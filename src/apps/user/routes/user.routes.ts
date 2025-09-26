import type { AppRouteType } from "../../../types/app.route.type.ts";
import UsersDashboardPage from "../UsersDashboardPage.tsx";
import UsersPage from "../UsersPage.tsx";
import UserPage from "../UserPage.tsx";
import UsersMetadataPage from "../UsersMetadataPage.tsx";


export const ROUTES_USERS = {

    users: '/users',
    user: '/users/:idUser',
    users_dashboard: '/users/dashboard',
    users_metadata: '/users/metadata',

}

export const UsersRouting = {

    pathUsers: () => ROUTES_USERS.users,
    pathUser: (idUser: string) => `${ROUTES_USERS.users}/${idUser}`,
    pathUsersDashboard: () => ROUTES_USERS.users_dashboard,
    pathUsersMetadata: () => ROUTES_USERS.users_metadata,

}


export const appRoutesUsers: AppRouteType[] = [
    {
        path: ROUTES_USERS.users,
        requiresAuth: true,
        element: UsersPage
    },
    {
        path: ROUTES_USERS.user,
        requiresAuth: true,
        element: UserPage
    },
    {
        path: ROUTES_USERS.users_dashboard,
        requiresAuth: true,
        element: UsersDashboardPage
    },
    {
        path: ROUTES_USERS.users_metadata,
        requiresAuth: true,
        element: UsersMetadataPage
    }
]


