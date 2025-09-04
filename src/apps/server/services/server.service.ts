import API from "../../../api/axios.ts";
import type { EventNameMapType, ServerEventLogType } from "../types/server.type.ts";


const resourceUrl = '/server';




const resourceServerEvent = `${resourceUrl}/event`;



const resourceServerEventLog = `${resourceServerEvent}/log`;



export const ServerEventLogService = {

    getEvent: (idEvent: string) => API.get<ServerEventLogType>(`${resourceServerEventLog}/${idEvent}`),

    getAlls: () => API.get<ServerEventLogType[]>(`${resourceServerEventLog}`),

    getEvents: () => API.get<string[]>(`${resourceServerEventLog}/event`),
    getEventsNames: () => API.get<EventNameMapType[]>(`${resourceServerEventLog}/event/name`),

    deleteEvent: (idEvent: string) => API.delete(`${resourceServerEventLog}/${idEvent}`),

}

