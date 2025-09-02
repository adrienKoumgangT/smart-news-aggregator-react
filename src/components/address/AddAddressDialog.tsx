import * as React from "react";
import {
    Avatar,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    IconButton,
    InputAdornment,
    Stack,
    Switch,
    TextField,
    Tooltip,
    FormControlLabel,
    useMediaQuery,
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import CloseIcon from "@mui/icons-material/Close";
import HomeWorkOutlinedIcon from "@mui/icons-material/HomeWorkOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PublicOutlinedIcon from "@mui/icons-material/PublicOutlined";
import LocalPostOfficeOutlinedIcon from "@mui/icons-material/LocalPostOfficeOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import type {AddressType} from "../../types/address.type.ts"; // alias if you prefer



const Transition = React.forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement<any, any> },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

interface AddAddressDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (data: AddressType) => Promise<void> | void;
    initial?: Partial<AddressType>;
    saving?: boolean; // optional external busy flag
}

export default function AddAddressDialog(
    {
        open,
        onClose,
        onSave,
        initial = {},
        saving = false,
    }: AddAddressDialogProps
) {
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [busy, setBusy] = React.useState(false);
    const [form, setForm] = React.useState<AddressType>({
        street: initial.street ?? "",
        city: initial.city ?? "",
        state: initial.state ?? "",
        zipCode: initial.zipCode ?? "",
        country: initial.country ?? "",
        primary: initial.primary ?? false,
    });

    const [errors, setErrors] = React.useState<Partial<Record<keyof AddressType, string>>>({});

    React.useEffect(() => {
        if (open) {
            setForm({
                street: initial.street ?? "",
                city: initial.city ?? "",
                state: initial.state ?? "",
                zipCode: initial.zipCode ?? "",
                country: initial.country ?? "",
                primary: initial.primary ?? false,
            });
            setErrors({});
            setBusy(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const handle = (k: keyof AddressType) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    const validate = () => {
        const next: Partial<Record<keyof AddressType, string>> = {};
        if (!form.street.trim()) next.street = "Street is required";
        if (!form.city.trim()) next.city = "City is required";
        if (!form.zipCode.trim()) next.zipCode = "ZIP/Postal code is required";
        if (!form.country.trim()) next.country = "Country is required";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!validate()) return;
        try {
            setBusy(true);
            await onSave({
                street: form.street.trim(),
                city: form.city.trim(),
                state: form.state.trim(),
                zipCode: form.zipCode.trim(),
                country: form.country.trim(),
                primary: !!form.primary,
            });
            onClose();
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
                    <HomeWorkOutlinedIcon fontSize="small" />
                </Avatar>
                <DialogTitle sx={{ p: 0, flexGrow: 1, fontWeight: 700 }}>Add Address</DialogTitle>
                <Tooltip title="Close">
                    <IconButton onClick={onClose}>
                        <CloseIcon />
                    </IconButton>
                </Tooltip>
            </Box>

            <DialogContent>
                <Box component="form" onSubmit={submit}>
                    <Stack spacing={2} sx={{ mt: 2 }}>
                        <TextField
                            label="Street"
                            value={form.street}
                            onChange={handle("street")}
                            required
                            error={!!errors.street}
                            helperText={errors.street}
                            fullWidth
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <PlaceOutlinedIcon fontSize="small" />
                                        </InputAdornment>
                                    ),
                                },
                            }}
                        />

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                label="City"
                                value={form.city}
                                onChange={handle("city")}
                                required
                                error={!!errors.city}
                                helperText={errors.city}
                                fullWidth
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <MapOutlinedIcon fontSize="small" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                label="State / Province / Region"
                                value={form.state}
                                onChange={handle("state")}
                                fullWidth
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PublicOutlinedIcon fontSize="small" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Stack>

                        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                            <TextField
                                label="ZIP / Postal Code"
                                value={form.zipCode}
                                onChange={handle("zipCode")}
                                required
                                error={!!errors.zipCode}
                                helperText={errors.zipCode}
                                fullWidth
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LocalPostOfficeOutlinedIcon fontSize="small" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                            <TextField
                                label="Country"
                                value={form.country}
                                onChange={handle("country")}
                                required
                                error={!!errors.country}
                                helperText={errors.country}
                                fullWidth
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <PublicOutlinedIcon fontSize="small" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                            />
                        </Stack>

                        <Divider />

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={!!form.primary}
                                    onChange={(e) => setForm((f) => ({ ...f, primary: e.target.checked }))}
                                />
                            }
                            label="Set as primary address"
                        />
                    </Stack>

                    <DialogActions sx={{ px: 0, pt: 2 }}>
                        <Button onClick={onClose}>Cancel</Button>
                        <Button
                            type="submit"
                            variant="contained"
                            disabled={busy || saving}
                        >
                            Save
                        </Button>
                    </DialogActions>
                </Box>
            </DialogContent>
        </Dialog>
    );
}