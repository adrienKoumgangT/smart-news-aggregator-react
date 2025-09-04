import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from "react-router-dom";
import {
    Box,
    Stack,
    Typography,
    Card,
    CardContent,
    CardHeader,
    Autocomplete,
    TextField,
    Tooltip,
    Button,
    Alert,
    Snackbar,
} from "@mui/material";
import { DataGrid, type GridColDef, type GridRenderCellParams } from "@mui/x-data-grid";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import Header from "../../components/layout/navbar/Header.tsx";
import type { EventNameMapType, ServerEventLogType } from "./types/server.type.ts";
import { ServerEventLogService } from "./services/server.service.ts";
import ConfirmDialog from "../../components/dialog/ConfirmDialog.tsx";
import { formatMillis } from "../../utils/utils.ts";
import { ServersRouting } from "./routes/server.routes.ts";


export default function ServerEventLogsPage() {
    const [map, setMap] = useState<EventNameMapType[]>([]);
    const [events, setEvents] = useState<ServerEventLogType[]>([]);
    const [loading, setLoading] = useState(true);

    const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
    const [selectedName, setSelectedName] = useState<string | null>(null);

    const [confirm, setConfirm] = useState<{open:boolean; id?:string}>({open:false});
    const [snack, setSnack] = useState<{open:boolean; msg:string; severity:'success'|'error'|'info'}>({open:false,msg:'',severity:'success'});

    const [error, setError] = useState<string | null>(null);

    const navigate = useNavigate();

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [m, e] = await Promise.all(
                [
                    ServerEventLogService.getEventsNames().then((res) => {return res.data}).catch((err) => {console.error(err); return []}),
                    ServerEventLogService.getAlls().then((res) => {return res.data}).catch((err) => {console.error(err); return []}),
                ]
            );
            setMap(m);
            setEvents(e);
        } catch (err: any) {
            setError(err?.message ?? "Load failed");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    // dependent name options
    const nameOptions = useMemo<string[]>(() => {
        if (!selectedEvent) return [];
        const entry = map.find((m) => m.event === selectedEvent);
        return entry?.names ?? [];
    }, [map, selectedEvent]);

    // client-side filtering of the full list
    const filteredRows = useMemo(() => {
        return events.filter((ev) => {
            if (selectedEvent && ev.event !== selectedEvent) return false;
            if (selectedName && ev.name !== selectedName) return false;
            return true;
        });
    }, [events, selectedEvent, selectedName]);

    const columns = useMemo<GridColDef<ServerEventLogType>[]>(() => [
        { field: "idServerEventLog", headerName: "ID", width: 100 },
        { field: "event", headerName: "Event", flex: 1, minWidth: 120 },
        {
            field: "name",
            headerName: "Name",
            flex: 1,
            minWidth: 200,
            renderCell: (params) => (
                <Tooltip title={params.value ?? ""}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {params.value}
                    </span>
                </Tooltip>
            )
        },
        {
            field: "message",
            headerName: "Message",
            flex: 1.2,
            minWidth: 220,
            renderCell: (params) => (
                <Tooltip title={params.value ?? ""}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {params.value}
                    </span>
                </Tooltip>
            )
        },
        {
            field: "createdAt",
            headerName: "Created",
            minWidth: 180,
            valueGetter: (p) => formatMillis(p as number | undefined),
        },
        {
            field: 'actions', headerName: 'Actions', sortable: false, filterable: false, width: 80,
            renderCell: (params: GridRenderCellParams) => (
                <IconButton aria-label="delete" color="error" onClick={() => setConfirm({open:true, id: params.row.idServerEventLog})}>
                    <DeleteIcon />
                </IconButton>
            )
        },
    ], []);


    const confirmDelete = async () => {
        if(!confirm.id) return;

        try {
            await ServerEventLogService.deleteEvent(confirm.id);
            setSnack({open:true, msg:'Event Log deleted', severity:'success'});
            setConfirm({open:false});
            await load();
        } catch (e: any) {
            setSnack({open:true, msg:e.message ?? 'Delete failed', severity:'error'});
        }
    }


    return (
        <Box>
            <Header past={ [] } current={ "Server Event Logs" } />

            <Box sx={{ p: 2 }}>
                <Typography variant="h5" sx={{ mb: 2 }}>Events</Typography>

                <Card sx={{ mb: 2 }}>
                    <CardHeader
                        title="Filters"
                        action={<Button onClick={load}>Refresh</Button>}
                        sx={{ mb: 2 }}
                    />
                    <CardContent>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            {/* Event filter */}
                            <Autocomplete
                                options={map.map((m) => m.event)}
                                value={selectedEvent}
                                onChange={(_, v) => {
                                    setSelectedEvent(v);
                                    setSelectedName(null); // reset name when event changes
                                }}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Event"
                                        placeholder="Select event"
                                    />
                                )}
                                fullWidth
                            />

                            {/* Name filter (depends on selected event) */}
                            <Autocomplete
                                options={nameOptions}
                                value={selectedName}
                                onChange={(_, v) => setSelectedName(v)}
                                renderInput={(params) => (
                                    <TextField
                                        {...params}
                                        label="Name"
                                        placeholder={selectedEvent ? "Select name" : "Select event first"}
                                    />
                                )}
                                fullWidth
                                disabled={!selectedEvent}
                            />

                            <Button
                                variant="outlined"
                                onClick={() => {
                                    setSelectedEvent(null);
                                    setSelectedName(null);
                                }}
                            >
                                Clear
                            </Button>
                        </Stack>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader title={`Results (${filteredRows.length})`} sx={{ mb: 2 }}/>
                    <CardContent>
                        <div style={{ width: "100%" }}>
                            <DataGrid
                                rows={filteredRows}
                                getRowId={(row) => row.idServerEventLog}
                                columns={columns}
                                loading={loading}
                                onRowDoubleClick={(p) => navigate(ServersRouting.pathServersEventLogDetail(p.row.idServerEventLog))}
                                // hideFooterPagination
                                disableRowSelectionOnClick
                                // If you want pagination, remove hideFooterPagination and set pageSizeOptions
                                pageSizeOptions={[25, 50, 100]}
                            />
                        </div>
                        {error && (
                            <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>
                        )}
                    </CardContent>
                </Card>

                <ConfirmDialog
                    open={confirm.open}
                    onClose={() => setConfirm({open:false})}
                    onConfirm={confirmDelete}
                    title="Delete user?"
                    message="This action cannot be undone."
                    confirmText="Delete"
                />

                <Snackbar open={snack.open} autoHideDuration={3000} onClose={()=>setSnack(s=>({...s, open:false}))}>
                    <Alert severity={snack.severity} variant="filled">{snack.msg}</Alert>
                </Snackbar>
            </Box>
        </Box>
    );
}

