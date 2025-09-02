import React, { forwardRef, useEffect, useState } from 'react';
import {
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Stack,
    TextField,
    Typography,
    MenuItem,
    Slide,
    CircularProgress,
} from "@mui/material";
import type { TransitionProps } from "@mui/material/transitions";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import type { UserStatusType, UserType } from "../types/user.type.ts";


const Transition = forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement<any, any> },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});


export default function EditUserDialog(
    {
        open,
        onClose,
        user,
        statuses,
        onSave,
    }:
    {
        open: boolean;
        onClose: () => void;
        user: UserType | null;
        statuses: UserStatusType[];
        onSave: (patch: Partial<UserType>) => Promise<void>;
    }
) {
    const [form, setForm] = useState<Partial<UserType>>({});
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (user && open) {
            setForm({
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                username: user.username,
                status: user.status,
            });
            setBusy(false);
        }
    }, [user, open]);

    const handle = (k: keyof UserType) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async () => {
        setBusy(true);
        await onSave(form);
        setBusy(false);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
            slots={{ transition: Transition }}
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: {
                        borderRadius: 3,
                        overflow: "hidden",
                        border: 1,
                        borderColor: "divider",
                    },
                },
            }}
        >
            <DialogTitle>Edit user</DialogTitle>
            <DialogContent>
                <Stack spacing={2} sx={{ mt: 1 }}>
                    <TextField label="First name" value={form.firstName ?? ""} onChange={handle("firstName")} fullWidth />
                    <TextField label="Last name" value={form.lastName ?? ""} onChange={handle("lastName")} fullWidth />
                    <TextField label="Username" value={form.username ?? ""} onChange={handle("username")} fullWidth />
                    <TextField
                        type="email"
                        label="Email"
                        value={form.email ?? ""}
                        onChange={handle("email")}
                        fullWidth
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <MailOutlineIcon fontSize="small" sx={{ mr: 1, ml: 0.5, color: "text.secondary" }} />
                                ),
                            },
                        }}
                    />
                    <TextField
                        select
                        label="Status"
                        value={form.status ?? ""}
                        onChange={handle("status")}
                        fullWidth
                        slotProps={{ select: { displayEmpty: true } }}
                    >
                        <MenuItem value="">
                            <em>None</em>
                        </MenuItem>
                        {statuses.map((s) => (
                            <MenuItem key={s.code} value={s.code}>
                                <Stack direction="row" alignItems="center" spacing={1}>
                                    <Chip size="small" variant="outlined" label={s.code} />
                                    <Typography>{s.label}</Typography>
                                </Stack>
                            </MenuItem>
                        ))}
                    </TextField>
                </Stack>
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    onClick={submit}
                    variant="contained"
                    disabled={busy}
                    startIcon={busy ? <CircularProgress size={18} color="inherit" /> : <EditOutlinedIcon />}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}
