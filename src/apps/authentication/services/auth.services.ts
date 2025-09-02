import API from "../../../api/axios.ts";


const resourceUrl = "/auth";

export const AuthenticationService = {

    putRegistration: async () => await API.put(
        `${resourceUrl}/registration`,
        {},
        { headers: { 'Content-Type': 'application/json' } }
    ),

    postLogin: async (email: string, password: string) => await API.post(
        `${resourceUrl}/login`,
        { email, password },
        { withCredentials: false, headers: { 'Content-Type': 'application/json' } }
    ),

    postLoginAlt: async (email: string, password: string) => await API.post(
        `${resourceUrl}/login-alt`,
        { email, password },
        { withCredentials: false, headers: { 'Content-Type': 'application/json' } }
    ),

    postForgotPassword: async (email: string) => await API.post(
        `${resourceUrl}/forgot-password`,
        { email },
        { withCredentials: false, headers: { 'Content-Type': 'application/json' } }
    ),



}
