import React from "react";

export interface AppRouteType {
    path: string;
    element: React.ComponentType;
    requiresAuth?: boolean;
    children?: AppRouteType[];
}

