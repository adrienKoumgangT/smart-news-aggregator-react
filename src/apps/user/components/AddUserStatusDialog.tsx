import * as React from "react";
import {
    Avatar,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    InputAdornment,
    Stack,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery,
    CircularProgress,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import CloseIcon from "@mui/icons-material/Close";
import LabelOutlinedIcon from "@mui/icons-material/LabelOutlined";
import TagOutlinedIcon from "@mui/icons-material/TagOutlined";
import PaletteOutlinedIcon from "@mui/icons-material/PaletteOutlined";
import type { UserStatusType } from "../types/user.type.ts";

const Transition = React.forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement<any, any> },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface AddUserStatusDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: { code: string; label: string; color?: string }) => Promise<void> | void;
    initial?: Partial<UserStatusType>;
    saving?: boolean; // optional external busy flag
}

export default function AddUserStatusDialog(
    {
        open,
        onClose,
        onSave,
        initial = {},
        saving = false,
    }: AddUserStatusDialogProps
) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [form, setForm] = React.useState<UserStatusType>({
        code: initial.code ?? "",
        label: initial.label ?? "",
        color: initial.color ?? "",
    });

    const [errors, setErrors] = React.useState<Partial<Record<keyof UserStatusType, string>>>({});
    const [busy, setBusy] = React.useState(false);

    React.useEffect(() => {
        if (open) {
            setForm({
                code: initial.code ?? "",
                label: initial.label ?? "",
                color: initial.color ?? "",
            });
            setErrors({});
            setBusy(false);
        }
    }, [open]);

    const validate = () => {
        const next: Partial<Record<keyof UserStatusType, string>> = {};
        if (!form.code.trim()) next.code = "Code is required";
        if (!/^[A-Z0-9_\-]+$/.test(form.code.trim())) {
            next.code = "Use A–Z, 0–9, _ or -";
        }
        if (!form.label.trim()) next.label = "Label is required";
        if (form.color && !/^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(form.color.trim())) {
            next.color = "Use hex like #2196F3";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!validate()) return;
        try {
            setBusy(true);
            await onSave({
                code: form.code.trim().toUpperCase(),
                label: form.label.trim(),
                color: (form.color && form.color.trim()) || undefined,
            });
            onClose();
        } finally {
            setBusy(false);
        }
    };

    // small round color preview
    const ColorDot = (
        <Box
            sx={{
                width: 14,
                height: 14,
                borderRadius: "50%",
                bgcolor: form.color || "transparent",
                border: form.color ? "1px solid rgba(0,0,0,0.2)" : "1px dashed",
            }}
        />
    );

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
            {/* Header */}
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    bgcolor: "background.paper",
                    borderBottom: 1,
                    borderColor: "divider",
                }}
            >
                <Avatar sx={{ width: 36, height: 36 }}>
                    <LabelOutlinedIcon fontSize="small" />
                </Avatar>
                <DialogTitle sx={{ p: 0, flexGrow: 1, fontWeight: 700 }}>Add Status</DialogTitle>
                <Tooltip title="Close">
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Tooltip>
            </Box>

            <DialogContent sx={{ pt: 2 }}>
                {/* Live preview */}
                <Stack direction="row" alignItems="center" spacing={1.5} sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary">
                        Preview
                    </Typography>
                    <Chip
                        size="small"
                        label={form.label || "New status"}
                        variant="outlined"
                        sx={{
                            borderColor: form.color || "divider",
                            color: form.color || "text.secondary",
                        }}
                    />
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Box component="form" onSubmit={submit}>
                    <Stack spacing={2}>
                        <TextField
                            label="Code"
                            value={form.code}
                            onChange={(e) =>
                                setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))
                            }
                            fullWidth
                            required
                            error={!!errors.code}
                            helperText={errors.code || "Example: ACTIVE, PENDING_APPROVAL"}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <TagOutlinedIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <TextField
                            label="Label"
                            value={form.label}
                            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                            fullWidth
                            required
                            error={!!errors.label}
                            helperText={errors.label}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <LabelOutlinedIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <TextField
                            label="Color"
                            value={form.color}
                            onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
                            placeholder="#RRGGBB"
                            fullWidth
                            error={!!errors.color}
                            helperText={errors.color || "Optional. Hex like #2196F3"}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PaletteOutlinedIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                    endAdornment: <InputAdornment position="end">{ColorDot}</InputAdornment>,
                                },
                            }}
                        />
                    </Stack>

                    <DialogActions sx={{ px: 0, pt: 2 }}>
                        <Button onClick={onClose}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={busy || saving}
                            startIcon={
                                busy || saving ? <CircularProgress color="inherit" size={18} /> : undefined
                            }
                        >
                            Save
                        </Button>
                    </DialogActions>
                </Box>
            </DialogContent>
        </Dialog>
    );
}

