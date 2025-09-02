
export interface LoginHistorySimple {
    loginTime: bigint | number | string;

    status: string;
}

export interface LoginHistory extends LoginHistorySimple {
    ipAddress?: string;

    userAgent?: string;
}
