import type { AppRouteType } from "../../../types/app.route.type.ts";
import ServerEventLogsPage from "../ServerEventLogsPage.tsx";
import ServerEventLogPage from "../ServerEventLogPage.tsx";


export const ROUTES_SERVER = {

    servers_event_log: '/servers/event/log',
    servers_event_log_detail: '/servers/event/log/:idServerEventLog',

}


export const ServersRouting = {

    pathServersEventLog: () => ROUTES_SERVER.servers_event_log,
    pathServersEventLogDetail: (idServerEventLog: string) => `${ROUTES_SERVER.servers_event_log}/${idServerEventLog}`,

}


export const appRouteServers: AppRouteType[] = [
    {
        path: ROUTES_SERVER.servers_event_log,
        requiresAuth: true,
        element: ServerEventLogsPage
    },
    {
        path: ROUTES_SERVER.servers_event_log_detail,
        requiresAuth: true,
        element: ServerEventLogPage
    },
]
