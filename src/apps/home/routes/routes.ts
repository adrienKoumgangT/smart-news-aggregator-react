import type { AppRouteType } from "../../../types/app.route.type.ts";
import HomePage from "../HomePage.tsx";


export const ROUTES_HOME = {
    home: '/home',
}


export const HomeRouting = {
    pathHome: () => ROUTES_HOME.home,
}


export const appRoutesHome: AppRouteType[] = [

    {
        path: ROUTES_HOME.home,
        requiresAuth: true,
        element: HomePage
    },

]
