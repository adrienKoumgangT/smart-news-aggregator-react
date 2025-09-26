import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardContent,
    CardHeader,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import UploadFileOutlinedIcon from "@mui/icons-material/UploadFileOutlined";
import type { GridPaginationModel } from "@mui/x-data-grid-pro";
import { DataGrid, type GridColDef } from "@mui/x-data-grid";
import Header from "../../components/layout/navbar/Header.tsx";
import type { ArticleType } from "./types/article.type.ts";
import { ArticleService } from "./services/article.service.ts";
import UploadCsvDialog from "./components/UploadCsvDialog.tsx";
import { ArticlesRouting } from "./routes/article.routes.ts";


function formatMillis(ms?: number) {
    if (ms == null) return "—";
    try { return new Date(ms).toLocaleString(); } catch { return "—"; }
}


export default function ArticlesPage() {
    const navigate = useNavigate();

    const [rows, setRows] = useState<ArticleType[]>([]);
    const [rowCount, setRowCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [uploadOpen, setUploadOpen] = useState(false);

    // DataGrid uses zero-based page index
    const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
        page: 0,
        pageSize: 25,
    });

    const load = useCallback(async (page: number, pageSize: number) => {
        setLoading(true);
        setError(null);
        try {
            const data = await ArticleService.getList({ page, pageSize })
                .then((res) => res.data);
            const articles = data.articles;
            const pagination = data.pagination;
            setRows(articles);
            setRowCount(pagination.total || articles.length);
        } catch (e: any) {
            setError(e?.message ?? "Load failed");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load(paginationModel.page, paginationModel.pageSize);
    }, [load, paginationModel.page, paginationModel.pageSize]);

    const columns = useMemo<GridColDef<ArticleType>[]>(() => [
        { field: "idArticle", headerName: "ID", minWidth: 160 },
        { field: "articleSource", headerName: "Source", minWidth: 120, flex: 0.6,
            renderCell: (p) => <Tooltip title={p.value ?? ""}><span>{p.value}</span></Tooltip>,
        },
        { field: "externArticleId", headerName: "External ID", minWidth: 140, flex: 0.7,
            renderCell: (p) => <Tooltip title={p.value ?? ""}><span>{p.value}</span></Tooltip>,
        },
        { field: "title", headerName: "Title", minWidth: 220, flex: 1.2,
            renderCell: (p) => (
                <Tooltip title={p.value ?? ""}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {p.value}
          </span>
                </Tooltip>
            ),
        },
        { field: "subTitle", headerName: "Subtitle", minWidth: 200, flex: 1,
            renderCell: (p) => (
                <Tooltip title={p.value ?? ""}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {p.value}
          </span>
                </Tooltip>
            ),
        },
        { field: "createdAt", headerName: "Created", minWidth: 170, valueGetter: (p) => formatMillis(p as number) },
        { field: "updatedAt", headerName: "Updated", minWidth: 170, valueGetter: (p) => formatMillis(p as number) },
        {
            field: "webUrl",
            headerName: "Open",
            width: 80,
            sortable: false,
            filterable: false,
            renderCell: (p) =>
                p.value ? (
                    <Tooltip title="Open article">
                        <IconButton size="small" onClick={() => window.open(p.value as string, "_blank")}>
                            <OpenInNewIcon fontSize="small" />
                        </IconButton>
                    </Tooltip>
                ) : null,
        },
    ], []);

    return (
        <Box>
            <Header past={ [] } current={ "Articles" } />

            <Box sx={{ p: { xs: 1, md: 2 } }}>
                <Card sx={{ mb: 2 }}>
                    <CardHeader
                        title={`Articles`}
                        action={
                            <Stack direction="row" spacing={1}>
                                <TextField
                                    label="Page size"
                                    type="number"
                                    size="small"
                                    value={paginationModel.pageSize}
                                    onChange={(e) => {
                                        const v = Math.max(1, Number(e.target.value) || 1);
                                        setPaginationModel(m => ({ ...m, page: 0, pageSize: v }));
                                    }}
                                    sx={{ width: 120 }}
                                    slotProps={{
                                        input: {
                                            inputProps: { min: 1 },    // ✅ native <input> attribute goes here
                                        },
                                    }}
                                />
                                <Button
                                    startIcon={<RefreshIcon />}
                                    onClick={() => load(paginationModel.page, paginationModel.pageSize)}
                                >
                                    Refresh
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={<UploadFileOutlinedIcon />}
                                    onClick={() => setUploadOpen(true)}
                                >
                                    Upload CSV
                                </Button>
                            </Stack>
                        }
                    />
                    <CardContent sx={{ pt: 0 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            Total: {rowCount.toLocaleString()}
                        </Typography>
                        <div style={{ height: 640, width: "100%" }}>
                            <DataGrid
                                rows={rows}
                                columns={columns}
                                getRowId={(r) => r.idArticle || ''}
                                loading={loading}
                                rowCount={rowCount}
                                paginationMode="server"
                                paginationModel={paginationModel}
                                onPaginationModelChange={setPaginationModel}
                                pageSizeOptions={[10, 25, 50, 100]}
                                disableRowSelectionOnClick
                                onRowDoubleClick={(p) => navigate(ArticlesRouting.pathArticle(p.row.idArticle))}
                            />
                        </div>
                        {error && (
                            <Typography color="error" sx={{ mt: 1 }}>{error}</Typography>
                        )}
                    </CardContent>
                </Card>

                <UploadCsvDialog
                    open={uploadOpen}
                    onClose={() => setUploadOpen(false)}
                    onUploaded={() => {
                        // re-load current page after successful upload
                        load(paginationModel.page, paginationModel.pageSize);
                    }}
                />
            </Box>
        </Box>
    );
}

