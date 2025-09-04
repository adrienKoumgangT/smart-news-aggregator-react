import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
    Avatar,
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    Chip,
    Divider,
    Grid,
    Stack,
    Typography,
    IconButton,
    Tooltip
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import AdminPanelSettingsOutlinedIcon from "@mui/icons-material/AdminPanelSettingsOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SendOutlinedIcon from "@mui/icons-material/SendOutlined";
import RestoreOutlinedIcon from "@mui/icons-material/RestoreOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import SmartphoneOutlinedIcon from "@mui/icons-material/SmartphoneOutlined";
import Header from "../../components/layout/navbar/Header.tsx";
import { UsersRouting } from "./routes/user.routes.ts";
import type { UserStatusType, UserType } from "./types/user.type.ts";
import { UserService } from "./services/user.service.ts";
import type { LoginHistory } from "./types/loginHistory.type.ts";
import type { AddressType } from "../../types/address.type.ts";
import ConfirmDialog from "../../components/dialog/ConfirmDialog.tsx";
import Row from "../../components/row/Row.tsx";
import EditUserDialog from "./components/EditUserDialog.tsx";
import AddAddressDialog from "../../components/address/AddAddressDialog.tsx";


// -------------------- Helpers --------------------
function formatMillis(m?: number) {
    if (!m && m !== 0) return "—";
    try {
        return new Date(m).toLocaleString();
    } catch {
        return "—";
    }
}

function initialsOf(u: Pick<UserType, "firstName" | "lastName">) {
    return `${u.firstName?.[0] ?? ""}${u.lastName?.[0] ?? ""}`.toUpperCase() || "U";
}




export default function UserPage() {
    const { idUser } = useParams();

    const navigate = useNavigate();

    // const theme = useTheme();
    // const full = useMediaQuery(theme.breakpoints.down("sm"));

    const [user, setUser] = useState<UserType | null>(null);
    const [statuses, setStatuses] = useState<UserStatusType[]>([]);
    const [loading, setLoading] = useState(true);
    const [editOpen, setEditOpen] = useState(false);
    const [confirmDel, setConfirmDel] = useState(false);
    const [editAddressOpen, setEditAddressOpen] = useState(false);
    const [addressDialogOpen, setAddressDialogOpen] = useState(false);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);
    const [editingInitial, setEditingInitial] = useState<Partial<AddressType>>({});
    const [busyAction, setBusyAction] = useState(false);


    useEffect(() => {
        if(idUser) {
            (async () => {
                try {
                    setLoading(true);
                    const [u, s] = await Promise.all(
                        [
                            UserService.getUser(idUser).then((res) => res.data),
                            UserService.getUserStatusList().then((res) => {return res.data}).catch(()=>[])
                        ]
                    );
                    setUser(u);
                    setStatuses(s);
                } finally {
                    setLoading(false);
                }
            })();
        }
    }, [idUser]);

    const statusMeta = React.useMemo(
        () => (user ? statuses.find((s) => s.code === user.status) : undefined),
        [user, statuses]
    );

    const toggleAdmin = async () => {
        if (!user) return;
        setBusyAction(true);
        const next = await UserService.updateUserAdmin(user.idUser!, { data: !user.isAdmin }).then((res) => res.data);
        setUser(next);
        setBusyAction(false);
    };

    const sendInvite = async () => {
        if (!user) return;
        setBusyAction(true);
        await UserService.inviteUser(user.idUser!);
        setBusyAction(false);
    };

    const resetPassword = async () => {
        if (!user) return;
        setBusyAction(true);
        await UserService.resetUserPassword(user.idUser!);
        setBusyAction(false);
    };

    const removeUser = async () => {
        if (!user) return;
        setBusyAction(true);
        await UserService.deleteUser(user.idUser!);
        setBusyAction(false);
        // navigate away if you use a router
        navigate(UsersRouting.pathUsers());
    };

    const saveEdits = async (patch: Partial<UserType>) => {
        if (!user) return;
        const updated = await UserService.updateUser(user.idUser!, patch).then((res) => res.data);
        setUser(updated);
    };

    const onSaveAddress = async (addr: AddressType) => {
        if (!user?.idUser) return;

        try {
            setBusyAction(true);

            // 1) Build next addresses array
            const prevAddrs = user.addresses ?? [];
            const nextAddrs = addr.primary
                ? [...prevAddrs.map(a => ({ ...a, primary: false })), addr] // ensure single primary
                : [...prevAddrs, addr];

            // 2) Build next user payload (send "all" to the service)
            const nextUser: UserType = {
                ...user,
                addresses: nextAddrs,
            };

            // 3) Persist to backend (service now receives full user payload)
            //    If your service expects just the addresses list, pass `nextAddrs` instead of `nextUser`.
            const refreshed = await UserService
                .updateUser(user.idUser, nextUser)
                .then(res => res.data)
                .catch(() => null);

            // 4) Update local state (prefer server response)
            setUser(refreshed ?? nextUser);

        } catch (e) {
            console.error(e);
        } finally {
            setBusyAction(false);
        }
    };

    const onEditAddress = (addr: AddressType, index: number) => {
        setEditingIndex(index);
        setEditingInitial(addr);
        setAddressDialogOpen(true);
    };

    const onSaveAddressEdit = async (updated: AddressType) => {
        if (!user?.idUser || editingIndex == null) return;

        try {
            setBusyAction(true);

            const prev = user.addresses ?? [];
            // start with a copy
            let next = [...prev];
            // replace target index
            next[editingIndex] = updated;

            // if updated is primary, unset others
            if (updated.primary) {
                next = next.map((a, idx) => ({ ...a, primary: idx === editingIndex }));
            }

            const nextUser: UserType = { ...user, addresses: next };

            const refreshed = await UserService.updateUser(user.idUser, nextUser)
                .then(r => r.data)
                .catch(() => null);

            setUser(refreshed ?? nextUser);
        } catch (e) {
            console.error(e);
        } finally {
            setBusyAction(false);
            setAddressDialogOpen(false);
            setEditingIndex(null);
        }
    };

    const onRemoveAddress = async (addr: AddressType) => {
        if (!user?.idUser) return;

        try {
            setBusyAction(true);

            // 1) Build next addresses (remove by comparing all fields or by ID if available)
            const prevAddrs = user.addresses ?? [];
            const nextAddrs = prevAddrs.filter(
                a =>
                    !(
                        a.street === addr.street &&
                        a.city === addr.city &&
                        a.state === addr.state &&
                        a.zipCode === addr.zipCode &&
                        a.country === addr.country
                    )
            );

            // 2) Build payload (send addresses or full user, depending on your API)
            const nextUser: UserType = { ...user, addresses: nextAddrs };

            // 3) Persist to backend
            const refreshed = await UserService
                .updateUser(user.idUser, nextUser) // or nextAddrs if that’s what your API expects
                .then(res => res.data)
                .catch(() => null);

            // 4) Update local state
            setUser(refreshed ?? nextUser);
        } catch (e) {
            console.error(e);
        } finally {
            setBusyAction(false);
        }
    };

    if (loading) {
        return (
            <Box>
                <Header
                    past={
                        [
                            {label: "Users", url: UsersRouting.pathUsers()},
                        ]
                    }
                    current={ "User Details" }
                />

                <Box sx={{ p: 2 }}>
                    <Typography variant="body1">Loading user…</Typography>
                </Box>
            </Box>
        );
    }
    if (!user) {
        return (
            <Box>
                <Header
                    past={
                        [
                            {label: "Users", url: UsersRouting.pathUsers()},
                        ]
                    }
                    current={ "User Details" }
                />

                <Box sx={{ p: 2 }}>
                    <Typography color="error">User not found.</Typography>
                </Box>
            </Box>
        );
    }


    return (
        <Box>
            <Header
                past={
                    [
                        {label: "Users", url: UsersRouting.pathUsers()},
                    ]
                }
                current={ "User Details" }
            />

            <Box>
                <Box sx={{ p: { xs: 1, md: 2 } }}>
                    {/* Header */}
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                        <Avatar sx={{ width: 48, height: 48 }}>{initialsOf(user)}</Avatar>

                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="h5" noWrap>
                                {user.firstName} {user.lastName}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                                <Typography variant="body2" color="text.secondary" noWrap>
                                    @{user.username}
                                </Typography>
                                <Chip
                                    size="small"
                                    label={user.isAdmin ? "Admin" : "User"}
                                    icon={<AdminPanelSettingsOutlinedIcon sx={{ fontSize: 16 }} />}
                                    variant={user.isAdmin ? "filled" : "outlined"}
                                    color={user.isAdmin ? "primary" : "default"}
                                />
                                <Chip
                                    size="small"
                                    label={statuses.length ? statusMeta?.label ?? user.status : user.status}
                                    variant="outlined"
                                    sx={{
                                        borderColor: statusMeta?.color ?? "divider",
                                        color: statusMeta?.color ?? "text.secondary",
                                    }}
                                />
                            </Stack>
                        </Box>
                    </Stack>

                    <Box flexGrow={1} />

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ mb: 2 }}>
                        <Button
                            startIcon={<EditOutlinedIcon />}
                            variant="outlined"
                            onClick={() => setEditOpen(true)}
                            disabled={busyAction}
                        >
                            Edit
                        </Button>
                        <Button
                            startIcon={<AdminPanelSettingsOutlinedIcon />}
                            onClick={toggleAdmin}
                            disabled={busyAction}
                        >
                            {user.isAdmin ? "Revoke Admin" : "Make Admin"}
                        </Button>
                        <Button
                            startIcon={<SendOutlinedIcon />}
                            onClick={sendInvite}
                            disabled={busyAction}
                        >
                            Send Invite
                        </Button>
                        <Button
                            startIcon={<RestoreOutlinedIcon />}
                            onClick={resetPassword}
                            disabled={busyAction}
                        >
                            Reset Password
                        </Button>
                        <Button
                            startIcon={<DeleteOutlineIcon />}
                            color="error"
                            variant="outlined"
                            onClick={() => setConfirmDel(true)}
                            disabled={busyAction}
                        >
                            Delete
                        </Button>
                    </Stack>

                    <Grid container spacing={2}>
                        {/* Profile */}
                        <Grid size={{xs: 12, md: 6}}>
                            <Card>
                                <CardHeader title="Profile" />
                                <CardContent>
                                    <Stack spacing={1.2}>
                                        <Row label="ID" value={user.idUser ?? "—"} />
                                        <Row label="Full name" value={`${user.firstName} ${user.lastName}`} />
                                        <Row label="Username" value={user.username} />
                                        <Row
                                            label="Email"
                                            value={
                                                <Stack direction="row" spacing={1} alignItems="center">
                                                    <EmailOutlinedIcon fontSize="small" />
                                                    <Typography>{user.email}</Typography>
                                                </Stack>
                                            }
                                        />
                                        <Row label="Status" value={user.status} />
                                        <Row label="Admin" value={user.isAdmin ? "Yes" : "No"} />
                                        <Row label="Created at" value={formatMillis(user.createdAt)} />
                                        <Row label="Updated at" value={formatMillis(user.updatedAt)} />
                                        <Row label="Last login at" value={user.lastLoginAt ?? "—"} />
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Addresses */}
                        <Grid size={{xs: 12, md: 6}}>
                            <Card>
                                <CardHeader
                                    title="Addresses"
                                    action={
                                        <Button
                                            size="small"
                                            startIcon={<LocationOnOutlinedIcon />}
                                            onClick={() => setEditAddressOpen(true)}
                                        >
                                            Add
                                        </Button>
                                    }
                                />
                                <CardContent>
                                    {(!user.addresses || user.addresses.length === 0) && (
                                        <Typography color="text.secondary">No addresses.</Typography>
                                    )}
                                    {(user.addresses ?? []).map((a, i) => (
                                        <Box key={i} sx={{ mb: 1.5 }}>
                                            <Stack direction="row" alignItems="center" justifyContent="space-between">
                                                <Stack direction="column" alignItems="center" justifyContent="space-between">
                                                    <Typography component="div" sx={{ flex: 1 }}>
                                                        {a.street}, {a.city} {a.state} {a.zipCode}, {a.country}
                                                    </Typography>
                                                    {a.primary && <Chip size="small" label="Primary" sx={{ ml: 1 }} />}
                                                </Stack>

                                                <Stack direction="row" spacing={0.5}>
                                                    <Tooltip title="Edit address">
                                                        <IconButton size="small" onClick={() => onEditAddress(a, i)}>
                                                            <EditOutlinedIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                    <Tooltip title="Remove address">
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={() => onRemoveAddress(a)} // <-- hook up to your remove handler
                                                        >
                                                            <DeleteOutlineIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </Stack>
                                            <Divider sx={{ mt: 1 }} />
                                        </Box>
                                    ))}
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Login history */}
                        <Grid size={{xs: 12}}>
                            <Card>
                                <CardHeader title="Login history" />
                                <CardContent>
                                    {(!user.loginHistory || user.loginHistory.length === 0) && (
                                        <Typography color="text.secondary">No login history.</Typography>
                                    )}
                                    <Stack spacing={0.75}>
                                        {(user.loginHistory ?? []).map((l: LoginHistory, i: number) => (
                                            <Stack key={i} direction="row" spacing={1.5} alignItems="center">
                                                <SmartphoneOutlinedIcon fontSize="small" />
                                                <Typography sx={{ minWidth: 220 }}>
                                                    {typeof l.loginTime === "bigint"
                                                        ? formatMillis(Number(l.loginTime))
                                                        : // if backend returns bigint as number/string, handle gracefully
                                                        formatMillis(Number(l.loginTime as unknown as number))}
                                                </Typography>
                                                <Typography sx={{ minWidth: 120 }}>{l.status}</Typography>
                                                <Typography sx={{ minWidth: 160, color: "text.secondary" }}>
                                                    {l.ipAddress ?? "—"}
                                                </Typography>
                                                <Typography color="text.secondary" noWrap title={l.userAgent}>
                                                    {l.userAgent ?? "—"}
                                                </Typography>
                                            </Stack>
                                        ))}
                                    </Stack>
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>

                    {/* Edit dialog */}
                    <EditUserDialog
                        open={editOpen}
                        onClose={() => setEditOpen(false)}
                        user={user}
                        statuses={statuses}
                        onSave={saveEdits}
                    />

                    {/* Delete confirmation */}
                    <ConfirmDialog
                        open={confirmDel}
                        onClose={() => setConfirmDel(false)}
                        onConfirm={removeUser}
                        busy={busyAction}
                        title="Delete user?"
                        message={
                            <>
                                <Typography gutterBottom>
                                    This will permanently delete <b>{user.firstName} {user.lastName}</b>.
                                </Typography>
                                <Typography color="text.secondary">This action cannot be undone.</Typography>
                            </>
                        }
                    />

                    {/* Add Address */}
                    <AddAddressDialog
                        open={editAddressOpen}
                        onClose={() => setEditAddressOpen(false)}
                        onSave={onSaveAddress}
                        // initial={}
                        saving={false}
                    />
                    <AddAddressDialog
                        open={addressDialogOpen}
                        onClose={() => { setAddressDialogOpen(false); setEditingIndex(null); }}
                        onSave={async (updated) => { await onSaveAddressEdit(updated); }}
                        initial={editingInitial}
                        saving={false}
                    />
                </Box>
            </Box>
        </Box>
    );
}



