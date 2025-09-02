import React, {forwardRef, useState} from 'react';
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
    FormControl, FormControlLabel,
    FormHelperText,
    IconButton,
    InputAdornment,
    MenuItem,
    Stack, Switch,
    TextField,
    Tooltip,
    Typography,
    useMediaQuery
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import BadgeIcon from "@mui/icons-material/Badge";
import AlternateEmailIcon from "@mui/icons-material/AlternateEmail";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import { useTheme } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import type { UserStatusType, UserType } from "../types/user.type.ts";
import LoadingButtonAlt from "./LoadingButtonAlt.tsx";

interface Props {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: UserType) => Promise<void> | void;
    statusOptions?: UserStatusType[];
    initial?: Partial<UserType>;
}

const Transition = forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

export default function AddUserDialog({ open, onClose, onSubmit, statusOptions = [], initial = {} }: Props) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState<UserType>(
        {
            firstName: '',
            lastName: '',
            username: '',
            email: '',
            isAdmin: false,
            status: '' ,
        }
    );

    const [errors, setErrors] = React.useState<Partial<Record<keyof typeof form, string>>>({});

    React.useEffect(() => {
        if (open) {
            setForm({
                firstName: initial.firstName ?? "",
                lastName: initial.lastName ?? "",
                username: initial.username ?? "",
                email: initial.email ?? "",
                status: initial.status ?? "",
                isAdmin: false
            });
            setErrors({});
            setBusy(false);
        }
    }, [open]);

    const handleChange =
        (key: keyof typeof form) =>
            (e: React.ChangeEvent<HTMLInputElement>) => {
                const value = e.target.value;

                setForm(prev => {
                    // base next state
                    const next = { ...prev, [key]: value };

                    // If first/last name changed, (optionally) auto-suggest username
                    if (key === 'firstName' || key === 'lastName') {
                        const makeSlug = (s: string) =>
                            s.trim().toLowerCase().replace(/\s+/g, '');

                        const prevSuggested =
                            `${makeSlug(prev.firstName ?? '')}.${makeSlug(prev.lastName ?? '')}`;

                        const newSuggested =
                            `${makeSlug(next.firstName ?? '')}.${makeSlug(next.lastName ?? '')}`;

                        // Only overwrite username if it was empty OR still equal to the previous suggestion
                        if (!prev.username || prev.username === prevSuggested) {
                            next.username = newSuggested;
                        }
                    }

                    return next;
                });

                // clear field-specific error if present
                setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));
            };

    const initials = `${form.firstName?.[0] ?? ""}${form.lastName?.[0] ?? ""}`.toUpperCase();

    const validate = () => {
        const next: Partial<Record<keyof typeof form, string>> = {};
        if (!form.firstName.trim()) next.firstName = "First name is required";
        if (!form.lastName.trim()) next.lastName = "Last name is required";
        if (!form.username.trim()) next.username = "Username is required";
        if (!form.email.trim()) next.email = "Email is required";
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Email is invalid";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!validate()) return;
        try {
            setBusy(true);
            await onSubmit({
                firstName: form.firstName.trim(),
                lastName: form.lastName.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                status: form.status || '',
                isAdmin: false
            });
            onClose();
        } finally {
            setBusy(false);
        }
    };

    const selectedStatus = statusOptions.find((s) => s.code === form.status);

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
                        borderColor: "divider"
                    }
                }
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    px: 2,
                    py: 1.5,
                    bgcolor: "background.paper",
                    borderBottom: 1,
                    borderColor: "divider"
                }}
            >
                <Avatar sx={{ width: 36, height: 36 }}>
                    <PersonAddAlt1Icon fontSize="small" />
                </Avatar>
                <DialogTitle sx={{ p: 0, flexGrow: 1, fontWeight: 700 }}>Add User</DialogTitle>
                <Tooltip title="Close">
                    <IconButton onClick={onClose} edge="end">
                        <CloseIcon />
                    </IconButton>
                </Tooltip>
            </Box>

            <DialogContent sx={{ pt: 2 }}>
                {/* Header cardish row */}
                <Stack direction="row" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                    <Avatar sx={{ width: 56, height: 56, fontWeight: 600 }}>{initials || "U"}</Avatar>
                    <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" noWrap>
                            {form.firstName || form.lastName ? `${form.firstName} ${form.lastName}`.trim() : "New user"}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" noWrap>
                            {form.email || "email not set"}
                        </Typography>
                    </Box>
                    <Box flexGrow={1} />
                    {form.status ? (
                        <Chip
                            label={selectedStatus?.label ?? form.status}
                            variant="outlined"
                            sx={{
                                borderColor: selectedStatus?.color || "divider",
                                color: selectedStatus?.color || "text.secondary"
                            }}
                        />
                    ) : (
                        <Tooltip title="Select a status for this user">
                            <InfoOutlinedIcon fontSize="small" color="disabled" />
                        </Tooltip>
                    )}
                </Stack>

                <Divider sx={{ mb: 2 }} />

                <Box component="form" onSubmit={submit}>
                    <Stack spacing={2}>
                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <FormControl fullWidth>
                                <TextField
                                    autoFocus
                                    label="First name"
                                    value={form.firstName}
                                    onChange={handleChange("firstName")}
                                    required
                                    error={!!errors.firstName}
                                    helperText={errors.firstName}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <BadgeIcon fontSize="small" />
                                                </InputAdornment>
                                            )
                                        }
                                    }}
                                />
                            </FormControl>

                            <FormControl fullWidth>
                                <TextField
                                    label="Last name"
                                    value={form.lastName}
                                    onChange={handleChange("lastName")}
                                    required
                                    error={!!errors.lastName}
                                    helperText={errors.lastName}
                                    slotProps={{
                                        input: {
                                            startAdornment: (
                                                <InputAdornment position="start">
                                                    <BadgeIcon fontSize="small" />
                                                </InputAdornment>
                                            )
                                        }
                                    }}
                                />
                            </FormControl>
                        </Stack>

                        <FormControl fullWidth>
                            <TextField
                                label="Username"
                                value={form.username}
                                onChange={handleChange("username")}
                                required
                                error={!!errors.username}
                                helperText={errors.username || "Use lowercase letters, dots or hyphens"}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PersonOutlineIcon fontSize="small" />
                                            </InputAdornment>
                                        )
                                    }
                                }}
                            />
                        </FormControl>

                        <FormControl fullWidth>
                            <TextField
                                type="email"
                                label="Email"
                                value={form.email}
                                onChange={handleChange("email")}
                                required
                                error={!!errors.email}
                                helperText={errors.email}
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <MailOutlineIcon fontSize="small" />
                                            </InputAdornment>
                                        )
                                    }
                                }}
                            />
                        </FormControl>

                        <FormControl fullWidth error={!!errors.status}>
                            <TextField
                                select
                                label="Status"
                                value={form.status}
                                onChange={handleChange("status")}
                                slotProps={{
                                    select: { displayEmpty: true }
                                }}
                            >
                                <MenuItem value="">
                                    <em>None</em>
                                </MenuItem>
                                {statusOptions.map((s) => (
                                    <MenuItem key={s.code} value={s.code}>
                                        <Stack direction="row" alignItems="center" spacing={1}>
                                            <Chip
                                                size="small"
                                                variant="outlined"
                                                label={s.code}
                                                sx={{
                                                    height: 22,
                                                    borderColor: s.color || "divider",
                                                    color: s.color || "text.secondary"
                                                }}
                                            />
                                            <Typography>{s.label}</Typography>
                                        </Stack>
                                    </MenuItem>
                                ))}
                            </TextField>
                            {errors.status && <FormHelperText>{errors.status}</FormHelperText>}
                        </FormControl>
                    </Stack>

                    <Divider sx={{ mt: 3, mb: 2 }} />

                    {/* ✅ Admin toggle */}
                    <FormControlLabel
                        control={
                            <Switch
                                checked={form.isAdmin}
                                onChange={(e) =>
                                    setForm((prev) => ({ ...prev, isAdmin: e.target.checked }))
                                }
                                color="primary"
                            />
                        }
                        label={
                            <Stack direction="row" alignItems="center" spacing={1}>
                                <AdminPanelSettingsOutlinedIcon fontSize="small" />
                                <Typography>Admin user</Typography>
                            </Stack>
                        }
                    />

                    <Divider sx={{ mt: 3, mb: 2 }} />

                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={1} alignItems="center">
                            <AlternateEmailIcon fontSize="small" color="disabled" />
                            <Typography variant="caption" color="text.secondary">
                                We’ll send an invite later from the Users list.
                            </Typography>
                        </Stack>
                    </Stack>

                    <DialogActions sx={{ px: 0, pt: 2 }}>
                        <Button onClick={onClose}>Cancel</Button>
                        <LoadingButtonAlt
                            type="submit"
                            variant="contained"
                            loading={busy}
                            startIcon={<PersonAddAlt1Icon />}
                        >
                            Create
                        </LoadingButtonAlt>
                    </DialogActions>
                </Box>
            </DialogContent>
        </Dialog>
    );
}