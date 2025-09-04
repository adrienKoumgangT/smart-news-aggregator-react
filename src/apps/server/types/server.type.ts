import type { RequestDataView } from "../../../types/data.type.ts";


export interface ServerEventLogSimpleType {

    idServerEventLog: string;

    event: string;

    curl?: string;

    name: string;

    message?: string;

    createdAt: number;

}

export interface ServerEventLogType extends ServerEventLogSimpleType {

    requestData?: RequestDataView;

}


export interface EventNameMapType {

    event: string;
    names: string[];

}
