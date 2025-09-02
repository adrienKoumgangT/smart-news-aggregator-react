import API from "../../../api/axios.ts";
import type {ListUserType, UserMeType, UserStatusType, UserType} from "../types/user.type.ts";
import type {DataBooleanType, DataNumberType} from "../../../types/data.type.ts";


const resourceUrl = '/user';

export const UserService = {
    /** Admin */

    getUsers: () => API.get<UserType[]>(`${resourceUrl}`),
    getUsersPaginated: () => API.get<ListUserType>(`${resourceUrl}/list`),
    registerUser: (user: UserType) => API.post<UserType>(`${resourceUrl}`, user),
    getUser: (idUser: string) => API.get<UserType>(`${resourceUrl}/${idUser}`),
    updateUser: (idUser: string, user: Partial<UserType>) => API.put<UserType>(`${resourceUrl}/${idUser}`, user),
    updateUserAdmin: (idUser: string, admin: DataBooleanType) => API.put<UserType>(`${resourceUrl}/${idUser}/admin`, admin),
    deleteUser: (idUser: string) => API.delete(`${resourceUrl}/${idUser}`),
    resetUserPassword: (idUser: string) => API.post<DataNumberType>(`${resourceUrl}/${idUser}/reset-password`),
    inviteUser: (idUser: string) => API.post<DataNumberType>(`${resourceUrl}/${idUser}/invite`),
    inviteUsers: (idsUser: string[]) => API.post<DataNumberType>(`${resourceUrl}/invites`, idsUser),

    /** User */

    getUserMe: () => API.get<UserMeType>(`${resourceUrl}/me`),
    updateUserMe: (user: UserMeType) => API.put<UserMeType>(`${resourceUrl}/me`, user),
    getUserStatusList: () => API.get<UserStatusType[]>(`${resourceUrl}/status`),
    createUserStatus: (userStatus: UserStatusType) => API.post<UserStatusType>(`${resourceUrl}/status`, userStatus),
    getUserStatus: (idUserStatus: string) => API.get<UserStatusType>(`${resourceUrl}/status/${idUserStatus}`),
    updateUserStatus: (idUserStatus: string, userStatus: UserStatusType) => API.put<UserStatusType>(`${resourceUrl}/status/${idUserStatus}`, userStatus),
    deleteUserStatus: (idUserStatus: string) => API.delete<UserStatusType>(`${resourceUrl}/status/${idUserStatus}`),

}
