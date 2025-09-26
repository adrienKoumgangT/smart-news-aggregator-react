import React, { useEffect, useState } from 'react';
import {
    Avatar,
    // Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    IconButton,
    Stack,
    TextField,
    Tooltip,
    CircularProgress,
    useMediaQuery
} from "@mui/material";
import { useTheme } from "@mui/material/styles";
import Slide from "@mui/material/Slide";
import type { TransitionProps } from "@mui/material/transitions";
import CloseIcon from "@mui/icons-material/Close";
import ArticleOutlinedIcon from "@mui/icons-material/ArticleOutlined";
import type { ArticleType } from "../types/article.type.ts";


const Transition = React.forwardRef(function Transition(
    props: TransitionProps & { children: React.ReactElement<any, any> },
    ref: React.Ref<unknown>
) {
    return <Slide direction="up" ref={ref} {...props} />;
});

type ArticleForm = Partial<ArticleType>;

export default function ArticleDialog(
    {
        open,
        onClose,
        initial,
        onSave,
    }: {
        open: boolean;
        onClose: () => void;
        initial?: ArticleForm; // if undefined -> create
        onSave: (payload: ArticleForm) => Promise<void> | void;
    }
) {
    const theme = useTheme();
    const full = useMediaQuery(theme.breakpoints.down("sm"));
    const [busy, setBusy] = useState(false);

    const [form, setForm] = useState<ArticleForm>({
        articleSource: "",
        externArticleId: "",
        title: "",
        subTitle: "",
        description: "",
        content: "",
        webUrl: "",
        imageUrl: "",
    });

    const [errors, setErrors] = useState<{ title?: string; articleSource?: string }>({});

    useEffect(() => {
        if (open) {
            setForm({
                articleSource: initial?.articleSource ?? "",
                externArticleId: initial?.externArticleId ?? "",
                title: initial?.title ?? "",
                subTitle: initial?.subTitle ?? "",
                description: initial?.description ?? "",
                content: initial?.content ?? "",
                webUrl: initial?.webUrl ?? "",
                imageUrl: initial?.imageUrl ?? "",
            });
            setErrors({});
            setBusy(false);
        }
    }, [open, initial]);

    const validate = () => {
        const next: typeof errors = {};
        if (!form.title?.trim()) next.title = "Title is required";
        if (!form.articleSource?.trim()) next.articleSource = "Source is required";
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const submit = async () => {
        if (!validate()) return;
        try {
            setBusy(true);
            await onSave({
                articleSource: form.articleSource?.trim() ?? "",
                externArticleId: form.externArticleId?.trim() ?? "",
                title: form.title?.trim() ?? "",
                subTitle: form.subTitle?.trim() ?? "",
                description: form.description?.trim() ?? "",
                content: form.content?.trim() ?? "",
                webUrl: form.webUrl?.trim() ?? "",
                imageUrl: form.imageUrl?.trim() ?? "",
            });
            onClose();
        } finally {
            setBusy(false);
        }
    };

    const handle = (k: keyof ArticleForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((f) => ({ ...f, [k]: e.target.value }));

    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="md"
            fullScreen={full}
            slots={{ transition: Transition }}
            slotProps={{
                paper: {
                    elevation: 0,
                    sx: { border: 1, borderColor: "divider", borderRadius: { xs: 0, sm: 3 } },
                },
            }}
        >
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
                <Avatar sx={{ width: 36, height: 36 }}><ArticleOutlinedIcon fontSize="small" /></Avatar>
                <DialogTitle sx={{ p: 0, flex: 1, fontWeight: 700 }}>
                    {initial?.idArticle ? "Edit Article" : "Add Article"}
                </DialogTitle>
                <Tooltip title="Close"><IconButton onClick={onClose}><CloseIcon /></IconButton></Tooltip>
            </Stack>

            <DialogContent sx={{ pt: 2 }}>
                <Stack spacing={2}>
                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField
                            label="Source"
                            value={form.articleSource ?? ""}
                            onChange={handle("articleSource")}
                            required
                            error={!!errors.articleSource}
                            helperText={errors.articleSource}
                            fullWidth
                        />
                        <TextField
                            label="External ID"
                            value={form.externArticleId ?? ""}
                            onChange={handle("externArticleId")}
                            fullWidth
                        />
                    </Stack>

                    <TextField
                        label="Title"
                        value={form.title ?? ""}
                        onChange={handle("title")}
                        required
                        error={!!errors.title}
                        helperText={errors.title}
                        fullWidth
                    />

                    <TextField
                        label="Subtitle"
                        value={form.subTitle ?? ""}
                        onChange={handle("subTitle")}
                        fullWidth
                    />

                    <TextField
                        label="Description"
                        value={form.description ?? ""}
                        onChange={handle("description")}
                        fullWidth
                        multiline
                        minRows={3}
                    />

                    <TextField
                        label="Content"
                        value={form.content ?? ""}
                        onChange={handle("content")}
                        fullWidth
                        multiline
                        minRows={6}
                    />

                    <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                        <TextField
                            label="Web URL"
                            value={form.webUrl ?? ""}
                            onChange={handle("webUrl")}
                            fullWidth
                        />
                        <TextField
                            label="Image URL"
                            value={form.imageUrl ?? ""}
                            onChange={handle("imageUrl")}
                            fullWidth
                        />
                    </Stack>
                </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 2, pb: 2 }}>
                <Button onClick={onClose}>Cancel</Button>
                <Button
                    variant="contained"
                    onClick={submit}
                    disabled={busy}
                    startIcon={busy ? <CircularProgress size={18} color="inherit" /> : undefined}
                >
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    );
}