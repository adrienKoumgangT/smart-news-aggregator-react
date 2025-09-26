import * as React from "react";
import {useCallback, useEffect, useState} from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Card,
    CardHeader,
    CardContent,
    Stack,
    Typography,
    Button,
    Tooltip,
    Chip
} from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ImageOutlinedIcon from "@mui/icons-material/ImageOutlined";


// Format ms → local string
const fmt = (ms?: number) => (ms == null ? "—" : new Date(ms).toLocaleString());
import Header from "../../components/layout/navbar/Header.tsx";
import {ArticlesRouting} from "./routes/article.routes.ts";
import {ArticleService} from "./services/article.service.ts";
import type {ArticleType} from "./types/article.type.ts";
import ArticleDialog from "./components/ArticleDialog.tsx";

function ScrollBox({ children, height = 180 }: { children: React.ReactNode; height?: number }) {
    return (
        <Box
            sx={{
                mt: 1,
                mb: 2,
                p: 1,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "background.default",
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                maxHeight: height,
                overflowY: "auto",
                fontSize: "0.9rem",
            }}
        >
            {children}
        </Box>
    );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <Stack direction="row" spacing={2} sx={{ alignItems: "flex-start" }}>
            <Typography component="div" sx={{ width: 140 }} color="text.secondary">
                {label}
            </Typography>
            <Typography component="div" sx={{ flex: 1 }}>{value}</Typography>
        </Stack>
    );
}

export default function ArticlePage() {
    const { idArticle } = useParams();

    const creating = !idArticle; // when there is no id, treat page as "create"
    const [row, setRow] = useState<ArticleType | null>(null);
    const [loading, setLoading] = useState(!creating);
    const [error, setError] = useState<string | null>(null);
    const [editOpen, setEditOpen] = useState(creating); // open dialog immediately if creating
    const [busy, setBusy] = useState(false);

    const load = useCallback(async () => {
        if (!idArticle) return;
        setLoading(true); setError(null);
        try {
            const data = await ArticleService.getArticle(idArticle).then((res) => res.data);
            setRow(data);
        } catch (e: any) {
            setError(e?.response?.data?.message ?? e?.message ?? "Failed to load");
        } finally {
            setLoading(false);
        }
    }, [idArticle]);

    useEffect(() => {
        if (!creating) load();
    }, [creating, load]);

    const doDelete = async () => {
        if (!row) return;
        if (!row.idArticle) return;
        if (!confirm(`Delete article "${row.title}"?`)) return;
        setBusy(true);
        await ArticleService.deleteArticle(row.idArticle);
        setBusy(false);
        window.history.back();
    };

    const saveEdits = async (payload: Partial<ArticleType>) => {
        if (creating) {
            const created = await ArticleService.postArticle(payload as ArticleType).then((res) => res.data);
            // Navigate to created detail or setRow and clear creating state
            window.location.assign(`/articles/${created.idArticle}`);
            return;
        }
        if (!row) return;
        if (!row.idArticle) return;
        const updated = await ArticleService.putArticle(row.idArticle, payload as ArticleType).then((res) => res.data);
        setRow(updated);
    };

    if (loading) return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
                gap: 4
            }}
        >
            <Stack
                spacing={2}
                sx={{
                    alignItems: 'center',
                    mt: { xs: 8, md: 0 },
                }}
            >
                <Header
                    past={
                        [
                            {label: "Articles", url: ArticlesRouting.pathArticles()},
                        ]
                    }
                    current={ "Article Details" }
                />

                <Box>
                    <Typography>Loading…</Typography>
                </Box>
            </Stack>
        </Box>
    );
    if (error) return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
                gap: 4
            }}
        >
            <Stack
                spacing={2}
                sx={{
                    alignItems: 'center',
                    mt: { xs: 8, md: 0 },
                }}
            >
                <Header
                    past={
                        [
                            {label: "Articles", url: ArticlesRouting.pathArticles()},
                        ]
                    }
                    current={ "Article Details" }
                />

                <Box>
                    <Typography color="error">{error}</Typography>
                </Box>
            </Stack>
        </Box>
    );

    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                flexDirection: 'column',
                gap: 4
            }}
        >
            <Stack
                spacing={2}
                sx={{
                    alignItems: 'center',
                    mt: { xs: 8, md: 0 },
                }}
            >
                <Header
                    past={
                        [
                            {label: "Articles", url: ArticlesRouting.pathArticles()},
                        ]
                    }
                    current={ "Article Details" }
                />

                <Box sx={{ p: { xs: 1, md: 2 } }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                        <Button startIcon={<ArrowBackIcon />} onClick={() => window.history.back()}>
                            Back
                        </Button>
                        <Typography variant="h5" sx={{ flex: 1 }}>
                            {creating ? "Create Article" : "Article Details"}
                        </Typography>

                        {!creating && (
                            <>
                                <Tooltip title="Open article">
              <span>
                <Button
                    startIcon={<OpenInNewIcon />}
                    onClick={() => row?.webUrl && window.open(row.webUrl, "_blank")}
                    disabled={!row?.webUrl}
                >
                  Open
                </Button>
              </span>
                                </Tooltip>
                                <Button startIcon={<EditOutlinedIcon />} onClick={() => setEditOpen(true)}>
                                    Edit
                                </Button>
                                <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={doDelete} disabled={busy}>
                                    Delete
                                </Button>
                            </>
                        )}
                    </Stack>

                    {!creating && row && (
                        <Card>
                            <CardHeader
                                title={row.title}
                                subheader={row.subTitle}
                                action={
                                    row.imageUrl ? (
                                        <Tooltip title="Open image">
                                            <Button startIcon={<ImageOutlinedIcon />} onClick={() => window.open(row.imageUrl, "_blank")}>
                                                Image
                                            </Button>
                                        </Tooltip>
                                    ) : null
                                }
                            />
                            <CardContent>
                                <Stack spacing={1.2}>
                                    <Row label="ID" value={row.idArticle} />
                                    <Row
                                        label="Source"
                                        value={
                                            <Stack direction="row" spacing={1} alignItems="center">
                                                <Chip size="small" label={row.articleSource} />
                                                <Typography component="span" color="text.secondary">Ext:</Typography>
                                                <Typography component="span">{row.externArticleId || "—"}</Typography>
                                            </Stack>
                                        }
                                    />
                                    <Row label="Web URL" value={row.webUrl || "—"} />
                                    <Row label="Image URL" value={row.imageUrl || "—"} />
                                    <Row label="Publicated" value={fmt(row.publicationDate)} />
                                    <Row label="Created" value={fmt(row.createdAt)} />
                                    <Row label="Updated" value={fmt(row.updatedAt)} />

                                    <Typography variant="subtitle2" sx={{ mt: 1 }}>Description</Typography>
                                    <ScrollBox height={140}>{row.description || "—"}</ScrollBox>

                                    <Typography variant="subtitle2">Content</Typography>
                                    <ScrollBox height={260}>{row.content || "—"}</ScrollBox>
                                </Stack>
                            </CardContent>
                        </Card>
                    )}

                    {/* Add / Edit */}
                    <ArticleDialog
                        open={editOpen}
                        onClose={() => setEditOpen(false)}
                        initial={creating ? undefined : row ?? undefined}
                        onSave={saveEdits}
                    />
                </Box>
            </Stack>
        </Box>
    );
}
