import type { AppRoute } from "../../../types/app.route.ts";
import HomePage from "../HomePage.tsx";


export const ROUTES_HOME = {
    home: '/home',
}


export const HomeRouting = {
    pathHome: () => ROUTES_HOME.home,
}


export const appRoutesHome: AppRoute[] = [

    {
        path: ROUTES_HOME.home,
        requiresAuth: true,
        element: HomePage
    },

]
