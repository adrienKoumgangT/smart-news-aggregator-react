import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Box,
    Button,
    Stack,
    Toolbar,
    Typography,
    Snackbar,
    Alert,
    IconButton
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/PersonAddAlt1';
import EmailIcon from '@mui/icons-material/Email';
import DeleteIcon from '@mui/icons-material/DeleteOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import Header from "../../components/layout/navbar/Header.tsx";
import AddUserDialog from "./components/AddUserDialog.tsx";
import ConfirmDialog from "../../components/dialog/ConfirmDialog.tsx";
import { UserService } from "./services/user.service.ts";
import type { UserStatusType, UserType } from "./types/user.type.ts";
import { UsersRouting } from "./routes/user.routes.ts";


export default function UsersPage() {
    const [rows, setRows] = useState<UserType[]>([]);
    const [loading, setLoading] = useState(false);

    const [addOpen, setAddOpen] = useState(false);
    const [snack, setSnack] = useState<{open:boolean; msg:string; severity:'success'|'error'|'info'}>({open:false,msg:'',severity:'success'});
    const [confirm, setConfirm] = useState<{open:boolean; id?:string}>({open:false});

    const [statusOptions, setStatusOptions] = useState<UserStatusType[]>([]);

    const navigate = useNavigate();

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [users, statuses] = await Promise.all(
                [
                    UserService.getUsers().then((res) => {return res.data}),
                    UserService.getUserStatusList().then((res) => {return res.data}).catch(()=>[])
                ]
            );
            setRows(users);
            setStatusOptions(statuses);
        } catch (e:any) {
            setSnack({open:true, msg:e.message ?? 'Load failed', severity:'error'});
        } finally { setLoading(false); }
    }, []);

    useEffect(() => { load(); }, [load]);

    const columns = useMemo<GridColDef[]>(() => ([
        { field: 'idUser', headerName: 'ID', minWidth: 140 },
        { field: 'firstName', headerName: 'First Name', flex: 1, minWidth: 160 },
        { field: 'lastName', headerName: 'Last Name', flex: 1, minWidth: 160 },
        { field: 'username', headerName: 'Username', flex: 1, minWidth: 220 },
        { field: 'email', headerName: 'Email', flex: 1, minWidth: 220 },
        { field: 'isAdmin', headerName: 'Admin', minWidth: 80 },
        { field: 'status', headerName: 'Status', minWidth: 100 },
        { field: 'createdAt', headerName: 'Created', minWidth: 180, valueGetter: (params) => new Date(params).toLocaleString() },
        { field: 'updatedAt', headerName: 'Updated', minWidth: 180, valueGetter: (params) => new Date(params).toLocaleString() },
        {
            field: 'actions', headerName: 'Actions', sortable: false, filterable: false, width: 80,
            renderCell: (params: GridRenderCellParams) => (
                <IconButton aria-label="delete" color="error" onClick={() => setConfirm({open:true, id: params.row.idUser})}>
                    <DeleteIcon />
                </IconButton>
            )
        }
    ]), []);

    const inviteAll = async () => {
        try {
            const ids = rows.map(r => r.idUser).filter((s): s is string => s !== undefined);
            const sent = await UserService.inviteUsers(ids);
            setSnack({open:true, msg:`Invitations sent: ${sent.data}`, severity:'success'});
        } catch (e:any) {
            setSnack({open:true, msg:e.message ?? 'Invite failed', severity:'error'});
        }
    }

    const handleCreate = async (data: UserType) => {
        try {
            await UserService.registerUser(data);
            setSnack({open:true, msg:'User created', severity:'success'});
            await load();
        } catch (e:any) {
            setSnack({open:true, msg:e.message ?? 'Create failed', severity:'error'});
        }
    }

    const confirmDelete = async () => {
        if (!confirm.id) return;
        try {
            await UserService.deleteUser(confirm.id);
            setSnack({open:true, msg:'User deleted', severity:'success'});
            setConfirm({open:false});
            await load();
        } catch (e:any) {
            setSnack({open:true, msg:e.message ?? 'Delete failed', severity:'error'});
        }
    }

    return (
        <Box>
            <Header past={ [] } current={ "Users" } />

            <Box sx={{ p: 2 }}>
                <Toolbar disableGutters sx={{ mb: 1, gap: 1, justifyContent:'space-between' }}>
                    <Typography variant="h5">Users</Typography>
                    <Stack direction="row" spacing={1}>
                        <Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>Refresh</Button>
                        <Button startIcon={<EmailIcon />} variant="outlined" onClick={inviteAll} disabled={rows.length===0}>Invite All</Button>
                        <Button startIcon={<AddIcon />} variant="contained" onClick={() => setAddOpen(true)}>Add User</Button>
                    </Stack>
                </Toolbar>

                <div style={{ width: '100%' }}>
                    <DataGrid
                        rows={rows}
                        getRowId={(row) => row.idUser}
                        columns={columns}
                        checkboxSelection
                        disableRowSelectionOnClick
                        loading={loading}
                        // hideFooterPagination
                        onRowDoubleClick={(p) => navigate(UsersRouting.pathUser(p.row.idUser))}
                    />
                </div>

                <AddUserDialog
                    open={addOpen}
                    onClose={() => setAddOpen(false)}
                    onSubmit={handleCreate}
                    statusOptions={statusOptions}
                />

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