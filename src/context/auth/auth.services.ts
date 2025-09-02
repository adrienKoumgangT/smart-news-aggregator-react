import API from "../../api/axios.ts";
import type { AuthUser } from "./AuthContext.tsx";

const resourceUrl = "/auth";

export const AuthService = {
    getAuthMe: () => API.get<AuthUser>(`${resourceUrl}/me`),
    logout: () => API.get(`${resourceUrl}/logout`),
}