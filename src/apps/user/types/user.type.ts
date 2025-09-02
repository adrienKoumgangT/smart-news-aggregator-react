import type { AddressType } from "../../../types/address.type.ts";
import type { LoginHistory } from "./loginHistory.type.ts";
import type { PaginationType } from "../../../types/pagination.type.ts";


export interface UserStatusType {
    idUserStatus?: string;

    code: string;
    label: string;
    color?: string;
}


export interface UserExternType {
    idUser?: string;

    firstName: string;
    lastName: string;

    username: string;

    image?: string;
    wallImage?: string;
}

export interface UserMeType extends UserExternType {
    email: string;

    lastLoginAt?: string;

    addresses?: AddressType[];
}

export interface UserType extends UserMeType {
    isAdmin: boolean;

    status: string;

    createdAt?: number;
    updatedAt?: number;

    loginHistory?: LoginHistory[];
}

export interface ListUserType {
    users: UserType[];

    pagination: PaginationType;
}
