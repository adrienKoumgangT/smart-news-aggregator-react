import type {AppRouteType} from "../../../types/app.route.type.ts";
import SignInSide from "../pages/SignInSide.tsx";
import SignIn from "../pages/SignIn.tsx";
import SignUp from "../pages/SignUp.tsx";


export const AUTHENTICATION_ROUTES = {
    login: '/login',
    signIn: '/sign-in',
    signUp: '/sign-up',
}

export const AuthenticationRouting = {
    pathAuthenticationLogin: () => AUTHENTICATION_ROUTES.login,
    pathAuthenticationSignIn: () => AUTHENTICATION_ROUTES.signIn,
    pathAuthenticationSignUp: () => AUTHENTICATION_ROUTES.signUp,
}

export const appRoutesAuthentication: AppRouteType[] = [
    {
        path: AUTHENTICATION_ROUTES.signIn,
        requiresAuth: false,
        element: SignInSide
    },
    {
        path: AUTHENTICATION_ROUTES.login,
        requiresAuth: false,
        element: SignIn
    },
    {
        path: AUTHENTICATION_ROUTES.signUp,
        requiresAuth: false,
        element: SignUp
    }
]
