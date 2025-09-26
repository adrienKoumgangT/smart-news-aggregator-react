import * as React from "react";
import { useEffect, useState } from 'react';
import {
    Avatar,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    CircularProgress,
    useMediaQuery
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import CloseIcon from "@mui/icons-material/Close";
import { Autocomplete } from "@mui/material";
import type {ArticleSourceType} from "../types/article.type.ts";
import {ArticleService} from "../services/article.service.ts";

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement<any, any> },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function UploadCsvDialog(
    {
        open,
        onClose,
        onUploaded, // callback to refresh the table after success
    }: {
        open: boolean;
        onClose: () => void;
        onUploaded?: () => void;
    }
) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [sources, setSources] = useState<ArticleSourceType[]>([]);
    const [loadingSources, setLoadingSources] = useState(false);

    const [selectedSource, setSelectedSource] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!open) return;
        setSelectedSource(null);
        setFile(null);
        setError(null);
        setBusy(false);

        (async () => {
            try {
                setLoadingSources(true);
                const data = await ArticleService.getSources()
                    .then((res) => res.data);
                setSources(data);
            } catch (e: any) {
                setError(e?.response?.data?.message ?? e?.message ?? "Failed to load sources");
            } finally {
                setLoadingSources(false);
            }
        })();
    }, [open]);

    const onPickFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0] ?? null;
        setFile(f);
    };

    const submit = async () => {
        if (!selectedSource || !file) {
            setError("Please select a source and choose a CSV file.");
            return;
        }
        try {
            setBusy(true);
            setError(null);
            const form = new FormData();
            form.append("file", file);
            await ArticleService.uploadCSV(selectedSource, form);
            onClose();
            onUploaded?.();
        } catch (e: any) {
            setError(e?.response?.data?.message ?? e?.message ?? "Upload failed");
        } finally {
            setBusy(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            fullScreen={fullScreen}
            slots={{ transition: Transition }}
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: { xs: 0, sm: 3 },
                        overflow: "hidden",
                        border: 1,
                        borderColor: "divider",
                    },
                },
            }}
        >
            <Stack direction="row" alignItems="center" sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }} spacing={1.5}>
                <Avatar sx={{ width: 36, height: 36 }}>
                    <UploadFileOutlinedIcon fontSize="small" />
                </Avatar>
                <DialogTitle sx={{ p: 0, flexGrow: 1, fontWeight: 700 }}>Upload Articles CSV</DialogTitle>
                <Tooltip title="Close">
                    <IconButton onClick={onClose}><CloseIcon /></IconButton>
                </Tooltip>
            </Stack>

            <DialogContent sx={{ pt: 2 }}>
                <Stack spacing={2}>
                    <Autocomplete
                        options={sources.map(s => s.name)}
                        value={selectedSource}
                        onChange={(_, v) => setSelectedSource(v)}
                        loading={loadingSources}
                        renderInput={(params) => (
                            <TextField
                                {...params}
                                label="Article source"
                                placeholder="Select source"
                                helperText="Select the source by name"
                            />
                        )}
                    />

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems="center">
                        <input
                            id="csv-file-input"
                            type="file"
                            accept=".csv,text/csv"
                            style={{ display: "none" }}
                            onChange={onPickFile}
                        />
                        <label htmlFor="csv-file-input">
                            <Button component="span" variant="outlined">
                                Choose CSV
                            </Button>
                        </label>
                        <Box sx={{ flex: 1 }}>
                            <TextField
                                label="Selected file"
                                value={file?.name ?? ""}
                                placeholder="No file chosen"
                                fullWidth
                                slotProps={{
                                    input: {
                                        readOnly: true,
                                    },
                                }}
                            />
                        </Box>
                    </Stack>

                    {error && (
                        <Box sx={{ color: "error.main", fontSize: 14 }}>{error}</Box>
                    )}
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 2, pb: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={submit}
                    variant="contained"
                    disabled={busy || !selectedSource || !file}
                    startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
                >
                    Upload
                </Button>
            </DialogActions>
        </Dialog>
    );
}
