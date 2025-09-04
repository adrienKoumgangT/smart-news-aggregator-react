export type JSONObject = Record<string, string | number | boolean | null | JSONObject[]>;

export interface RequestDataView {
    url: string;
    method: string;
    body: Record<string, JSONObject>;    // Map<String, Object>
    args: Record<string, JSONObject>;    // Map<String, Object>
    headers: Record<string, JSONObject>; // Map<String, Object>
    form: Record<string, JSONObject>;    // Map<String, Object>
}


export interface DataNumberType {
    data: number;
}

export interface DataBooleanType {
    data: boolean;
}
