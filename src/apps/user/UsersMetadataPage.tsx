import { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Stack,
    Typography
} from '@mui/material';
import { DataGrid, type GridColDef } from '@mui/x-data-grid';
import AddIcon from '@mui/icons-material/Add';
import Header from "../../components/layout/navbar/Header.tsx";
import type {UserStatusType} from "./types/user.type.ts";
import { UserService } from "./services/user.service.ts";
import AddUserStatusDialog from "./components/AddUserStatusDialog.tsx";


export default function UsersMetadataPage() {
    const [rows, setRows] = useState<UserStatusType[]>([]);
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<UserStatusType>({ code: '', label: '', color: '' });

    const load = async () => {
        setRows(
            await UserService.getUserStatusList()
                .then((res) => {return res.data})
                .catch(()=>[])
        );
    }
    useEffect(() => { load(); }, []);

    const cols: GridColDef[] = [
        { field: 'idUserStatus', headerName: 'ID', width: 160 },
        { field: 'code', headerName: 'Code', width: 150 },
        { field: 'label', headerName: 'Label', flex: 1, minWidth: 200 },
        { field: 'color', headerName: 'Color', width: 120 },
    ];

    const add = async () => {
        await UserService.createUserStatus(form);
        setOpen(false);
        setForm({ code: '', label: '', color: '' });
        await load();
    }

    const del = async (idUserStatus: string) => {
        await UserService.deleteUserStatus(idUserStatus);
        await load();
    }

    return (
        <Box>
            <Header past={ [] } current={ "Users Meta Data" } />

            <Box sx={{ p: 2 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="h5">Users Metadata ({rows.length})</Typography>
                    <Button
                        startIcon={<AddIcon />}
                        variant="contained"
                        onClick={()=>setOpen(true)}
                    >
                        Add Status
                    </Button>
                </Stack>

                <div style={{ width: "100%" }}>
                    <DataGrid
                        rows={rows}
                        columns={cols}
                        hideFooterPagination
                        onRowDoubleClick={(p)=>del(p.row.idUserStatus)}
                        getRowId={(r)=>r.idUserStatus}
                    />
                </div>

                <AddUserStatusDialog
                    open={open}
                    onClose={()=>setOpen(false)}
                    onSave={add}
                />
            </Box>
        </Box>
    );
}
