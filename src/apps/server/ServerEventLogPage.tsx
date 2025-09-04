import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Divider,
    Stack,
    Typography,
} from "@mui/material";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import Header from "../../components/layout/navbar/Header.tsx";
import { ServersRouting } from "./routes/server.routes.ts";
import type {ServerEventLogType} from "./types/server.type.ts";
import {ServerEventLogService} from "./services/server.service.ts";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Dialog from "@mui/material/Dialog";
import {formatMillis} from "../../utils/utils.ts";


function JsonBlock({ obj }: { obj: any }) {
    if (!obj) return <Typography color="text.secondary">—</Typography>;
    return (
        <Box
            component="pre"
            sx={{
                mt: 1,
                mb: 2,
                p: 1,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "background.default",
                fontFamily: "monospace",
                fontSize: "0.85rem",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                maxHeight: 200,      // fixed max height
                overflowY: "auto",   // scroll vertically if needed
            }}
        >
            {JSON.stringify(obj, null, 2)}
        </Box>
    );
}

export default function ServerEventLogPage() {
    const { idServerEventLog } = useParams();

    const navigate = useNavigate();

    // const theme = useTheme();
    // const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [event, setEvent] = useState<ServerEventLogType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        if(idServerEventLog) {
            (async () => {
                try {
                    setLoading(true);
                    const data = await ServerEventLogService.getEvent(idServerEventLog)
                        .then((res) => res.data);
                    setEvent(data);
                } catch (e: any) {
                    setError(e.message);
                } finally {
                    setLoading(false);
                }
            })();
        }
    }, [idServerEventLog]);

    const handleDelete = async () => {
        if (!event) return;
        try {
            setDeleting(true);
            await ServerEventLogService.deleteEvent(event.idServerEventLog);
            // Redirect or show success message
            navigate(ServersRouting.pathServersEventLog());
        } catch (e) {
            console.error(e);
            setDeleting(false);
        }
    };

    if (loading) return (
        <Box>
            <Header
                past={
                    [
                        {label: "Server Event Logs", url: ServersRouting.pathServersEventLog()},
                    ]
                }
                current={ "Server Event Log Details" }
            />

            <Typography>Loading…</Typography>
        </Box>
    );
    if (error) return (
        <Box>
            <Header
                past={
                    [
                        {label: "Server Event Logs", url: ServersRouting.pathServersEventLog()},
                    ]
                }
                current={ "Server Event Log Details" }
            />

            <Typography color="error">{error}</Typography>
        </Box>
    );
    if (!event) return (
        <Box>
            <Header
                past={
                    [
                        {label: "Server Event Logs", url: ServersRouting.pathServersEventLog()},
                    ]
                }
                current={ "Server Event Log Details" }
            />

            <Typography>No event found</Typography>
        </Box>
    );

    return (
        <Box>
            <Header
                past={
                    [
                        {label: "Server Event Logs", url: ServersRouting.pathServersEventLog()},
                    ]
                }
                current={ "Server Event Log Details" }
            />

            <Box>
                <Box sx={{ p: { xs: 1, md: 2 } }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                        <Typography variant="h5" sx={{ flexGrow: 1 }}>
                            Event Details
                        </Typography>
                        <Button
                            color="error"
                            variant="contained"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={() => setConfirmOpen(true)}
                        >
                            Delete
                        </Button>
                    </Stack>

                    <Card sx={{ mb: 2 }}>
                        <CardHeader title="Event Info" />
                        <CardContent>
                            <Typography><b>ID:</b> {event.idServerEventLog}</Typography>
                            <Typography><b>Event:</b> {event.event}</Typography>
                            <Typography><b>Name:</b> {event.name}</Typography>

                            <Typography><b>Message:</b></Typography>
                            <Box
                                sx={{
                                    mt: 1,
                                    mb: 2,
                                    p: 1,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 1,
                                    bgcolor: "background.default",
                                    fontFamily: "monospace",
                                    fontSize: "0.85rem",
                                    whiteSpace: "pre-wrap",
                                    wordBreak: "break-word",
                                    maxHeight: 200,      // fixed max height
                                    overflowY: "auto",   // scroll vertically if needed
                                }}
                            >
                                {event.message ?? "—"}
                            </Box>

                            <Typography><b>Curl:</b></Typography>
                            <Box
                                sx={{
                                    mt: 1,
                                    mb: 2,
                                    p: 1,
                                    border: "1px solid",
                                    borderColor: "divider",
                                    borderRadius: 1,
                                    bgcolor: "background.default",
                                    fontFamily: "monospace",
                                    fontSize: "0.85rem",
                                    whiteSpace: "pre-wrap",
                                    wordBreak: "break-word",
                                    maxHeight: 200,      // fixed max height
                                    overflowY: "auto",   // scroll vertically if needed
                                }}
                            >
                                {event.curl ?? "—"}
                            </Box>
                            <Typography><b>Created At:</b> {formatMillis(event.createdAt)}</Typography>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader title="Request Data" />
                        <CardContent>
                            {event.requestData ? (
                                <Stack spacing={2}>
                                    <Typography><b>URL:</b> {event.requestData.url}</Typography>
                                    <Typography><b>Method:</b> {event.requestData.method}</Typography>
                                    <Divider />
                                    <Typography variant="subtitle2">Headers</Typography>
                                    <JsonBlock obj={event.requestData.headers} />
                                    <Typography variant="subtitle2">Args</Typography>
                                    <JsonBlock obj={event.requestData.args} />
                                    <Typography variant="subtitle2">Body</Typography>
                                    <JsonBlock obj={event.requestData.body} />
                                    <Typography variant="subtitle2">Form</Typography>
                                    <JsonBlock obj={event.requestData.form} />
                                </Stack>
                            ) : (
                                <Typography color="text.secondary">No request data</Typography>
                            )}
                        </CardContent>
                    </Card>

                    {/* Confirm delete */}
                    <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
                        <DialogTitle>Delete Event</DialogTitle>
                        <DialogContent>
                            <Typography>
                                Are you sure you want to delete event <b>{event.name}</b>?
                            </Typography>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
                            <Button
                                color="error"
                                variant="contained"
                                onClick={handleDelete}
                                disabled={deleting}
                            >
                                {deleting ? "Deleting…" : "Delete"}
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Box>
            </Box>
        </Box>
    );
}
