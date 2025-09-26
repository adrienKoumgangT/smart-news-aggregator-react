import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    Box,
    Card,
    CardHeader,
    CardContent,
    Stack,
    Typography,
    Chip,
    Button,
    Divider,
    Avatar,
    CircularProgress,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ReplyIcon from "@mui/icons-material/Reply";
import Header from "../../components/layout/navbar/Header.tsx";
import { ArticlesRouting } from "./routes/article.routes.ts";
import type { ArticleType, EmbeddedCommentType } from "./types/article.type.ts";
import { ArticleService } from "./services/article.service.ts";

const fmt = (ms?: number) => (ms == null ? "—" : new Date(ms).toLocaleString());


function scrollBoxSx(height: number) {
    return {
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
    } as const;
}

function CommentItem({
                         comment,
                         onLoadMore,
                         loading,
                     }: {
    comment: EmbeddedCommentType;
    onLoadMore: () => void;
    loading: boolean;
}) {
    const depth = comment.depth ?? 0;
    return (
        <Stack sx={{ pl: depth * 2 }}>
            <Stack direction="row" spacing={1} alignItems="center">
                <Avatar sx={{ width: 28, height: 28 }}>{(comment.authorName?.[0] ?? "U").toUpperCase()}</Avatar>
                <Typography variant="subtitle2">{comment.authorName ?? "Unknown"}</Typography>
                {comment.title && (
                    <Chip size="small" label={comment.title} variant="outlined" />
                )}
            </Stack>

            <Typography sx={{ mt: 0.5 }}>{comment.content}</Typography>

            {/* Reactions + Load more */}
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                <Typography variant="caption" color="text.secondary">
                    👍 {comment.reactionCount.like} · ❤️ {comment.reactionCount.love} · 😆 {comment.reactionCount.haha} ·
                    😮 {comment.reactionCount.wow} · 😢 {comment.reactionCount.sad} · 😡 {comment.reactionCount.angry}
                </Typography>

                <Box sx={{ flex: 1 }} />

                {comment.hasMoreReplies && (
                    <Button
                        size="small"
                        startIcon={loading ? <CircularProgress size={14} /> : <ReplyIcon />}
                        onClick={onLoadMore}
                        disabled={loading}
                    >
                        {loading ? "Loading…" : "Load more replies"}
                    </Button>
                )}
            </Stack>
            <Divider sx={{ mt: 1 }} />
        </Stack>
    );
}


export default function ArticleFePage() {
    const { idArticle } = useParams();

    const [article, setArticle] = useState<ArticleType | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Track per-comment loading/cursor if your API supports it
    const [commentLoading, setCommentLoading] = useState<Record<string, boolean>>({});
    const [commentCursor, setCommentCursor] = useState<Record<string, string | undefined>>({});

    useEffect(() => {
        if(!idArticle) return;

        (async () => {
            try {
                setLoading(true);
                const a = await ArticleService.getArticle(idArticle).then((res) => res.data);
                setArticle(a);
            } catch (e: any) {
                setError(e?.response?.data?.message ?? e?.message ?? "Failed to load article");
            } finally {
                setLoading(false);
            }
        })();
    }, [idArticle]);

    const loadMoreFor = async (parent: EmbeddedCommentType) => {
        if (!article || !parent.idComment) return;

        setCommentLoading((m) => ({ ...m, [parent.idComment!]: true }));
        try {
            const cursor = commentCursor[parent.idComment!];
            const data = await ArticleService.getArticleCommentReplies(article.idArticle!, parent.idComment!, cursor).then((res) => res.data);

            // Insert new replies *after* the parent and after existing replies of that parent.
            setArticle((prev) => {
                if (!prev) return prev;
                const list = [...prev.comments];

                // Find parent index and the span of existing descendants (by depth)
                const parentIdx = list.findIndex((c) => c.idComment === parent.idComment);
                if (parentIdx === -1) return prev;

                const parentDepth = list[parentIdx].depth ?? 0;
                let insertIdx = parentIdx + 1;
                while (insertIdx < list.length && (list[insertIdx].depth ?? 0) > parentDepth) {
                    insertIdx++;
                }

                const toInsert = data.comments.map((c: any) => ({
                    ...c,
                    depth: (c.depth ?? parentDepth + 1), // ensure they render as children
                }));

                const nextComments = [
                    ...list.slice(0, insertIdx),
                    ...toInsert,
                    ...list.slice(insertIdx),
                ];

                // Update parent's hasMoreReplies based on API response
                const updatedParent = {
                    ...list[parentIdx],
                    hasMoreReplies: data.hasMore,
                };
                nextComments[parentIdx] = updatedParent;

                return { ...prev, comments: nextComments };
            });

            if (data.nextCursor) {
                setCommentCursor((m) => ({ ...m, [parent.idComment!]: data.nextCursor }));
            } else {
                setCommentCursor((m) => ({ ...m, [parent.idComment!]: undefined }));
            }
        } finally {
            setCommentLoading((m) => ({ ...m, [parent.idComment!]: false }));
        }
    };

    if (loading) return (
        <Box>
            <Header past={ [{label: "Articles", url: ArticlesRouting.pathArticlesFe()},] } current={ "Articles" } />

            <Box sx={{ p: { xs: 1, md: 2 } }}>
                <Typography>Loading…</Typography>
            </Box>
        </Box>
    );
    if (error) return (
        <Box>
            <Header past={ [{label: "Articles", url: ArticlesRouting.pathArticlesFe()},] } current={ "Articles" } />

            <Box sx={{ p: { xs: 1, md: 2 } }}>
                <Typography color="error">{error}</Typography>
            </Box>
        </Box>
    );
    if (!article) return (
        <Box>
            <Header past={ [{label: "Articles", url: ArticlesRouting.pathArticlesFe()},] } current={ "Articles" } />

            <Box sx={{ p: { xs: 1, md: 2 } }}>
                <Typography>Not found</Typography>
            </Box>
        </Box>
    );

    return (
        <Box>
            <Header past={ [{label: "Articles", url: ArticlesRouting.pathArticlesFe()},] } current={ "Articles" } />

            <Box sx={{ p: { xs: 1, md: 2 } }}>
                <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <Typography variant="h5" sx={{ flex: 1 }}>{article.title}</Typography>
                    {article.webUrl && (
                        <Button startIcon={<OpenInNewIcon />} onClick={() => window.open(article.webUrl!, "_blank")}>
                            Open
                        </Button>
                    )}
                </Stack>

                <Card sx={{ mb: 2 }}>
                    <CardHeader
                        title={article.subTitle}
                        subheader={
                            <Typography component="div" color="text.secondary">
                                Source: <Chip size="small" label={article.articleSource} sx={{ ml: 1 }} /> • Created {fmt(article.createdAt)}
                            </Typography>
                        }
                    />
                    <CardContent>
                        {/* Image */}
                        {article.imageUrl && (
                            <Box
                                component="img"
                                src={article.imageUrl}
                                alt={article.title}
                                sx={{ width: "100%", maxHeight: 420, objectFit: "cover", borderRadius: 1, mb: 2 }}
                            />
                        )}

                        {/* Description */}
                        {article.description && (
                            <>
                                <Typography variant="subtitle2" sx={{ mb: 0.5 }}>Description</Typography>
                                <Box sx={scrollBoxSx(140)}>{article.description}</Box>
                            </>
                        )}

                        {/* Content */}
                        <Typography variant="subtitle2" sx={{ mt: 2, mb: 0.5 }}>Content</Typography>
                        <Box sx={scrollBoxSx(260)}>{article.content}</Box>

                        {/* Tags */}
                        <Divider sx={{ my: 2 }} />
                        <Stack direction="row" spacing={1} flexWrap="wrap">
                            {article.tags.map((t) => <Chip key={t} label={t} size="small" />)}
                        </Stack>
                    </CardContent>
                </Card>

                {/* Comments */}
                <Card>
                    <CardHeader title={`Comments (${article.comments.length})`} />
                    <CardContent>
                        {article.comments.length === 0 && (
                            <Typography color="text.secondary">No comments.</Typography>
                        )}

                        <Stack spacing={1.5}>
                            {article.comments.map((c) => (
                                <CommentItem
                                    key={c.idComment ?? `${c.authorName}-${c.content}-${c.depth}`}
                                    comment={c}
                                    loading={!!(c.idComment && commentLoading[c.idComment])}
                                    onLoadMore={() => loadMoreFor(c)}
                                />
                            ))}
                        </Stack>
                    </CardContent>
                </Card>
            </Box>
        </Box>
    );
}
