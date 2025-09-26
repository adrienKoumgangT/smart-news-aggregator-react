// import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    CardHeader,
    Stack,
    Typography,
    Chip,
    Button,
    Divider,
} from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import type { ArticleSimpleType } from "../types/article.type.ts";

const fmt = (ms?: number) => (ms == null ? "—" : new Date(ms).toLocaleString());


export interface ArticleCardProps {
    article: ArticleSimpleType;
}

export default function ArticleCard({article}: ArticleCardProps) {

    const norm = (s: string) => s?.trim();
    const uniqueTags = Array.from(new Set((article.tags ?? []).map(norm)));

    return (
        <Card key={article.idArticle ?? `${article.articleSource}-${article.externArticleId}-${article.createdAt}`}>
            <CardHeader
                title={article.title}
                subheader={article.subTitle}
                action={
                    article.webUrl ? (
                        <Button startIcon={<OpenInNewIcon />} onClick={() => window.open(article.webUrl!, "_blank")}>
                            Open
                        </Button>
                    ) : null
                }
            />
            <CardContent>
                <Stack spacing={1}>
                    <Stack>
                        <Typography component="div" color="text.secondary">
                            Intern Source: <Chip size="small" label={article.articleSource} sx={{ ml: 1 }} />
                        </Typography>
                        {article.source && (
                            <Typography component="div" color="text.secondary">
                                Extern Source: <Chip size="small" label={article.source} sx={{ ml: 1 }} />
                            </Typography>
                        )}
                        <Typography component="div" color="text.secondary">
                            Publicated: {fmt(article.publicationDate)}
                        </Typography>
                    </Stack>

                    {/* Description */}
                    {article.description && (
                        <Typography variant="body2">{article.description}</Typography>
                    )}

                    <Divider />

                    {/* Description */}
                    {article.content && (
                        <Typography variant="body2">{article.content}</Typography>
                    )}

                    {/* Image (optional) */}
                    {article.imageUrl && (
                        <Box>
                            <Divider />
                            <Box
                                component="img"
                                src={article.imageUrl}
                                alt={article.title}
                                sx={{ width: "100%", maxHeight: 360, objectFit: "cover", borderRadius: 1 }}
                            />
                        </Box>
                    )}

                    <Divider />

                    {/* Tags */}
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                        {uniqueTags.map((label, i) => {
                            const slug = label.toLowerCase().replace(/\s+/g, '-');
                            return <Chip key={`${slug}-${i}`} label={label} size="small" />;
                        })}
                    </Stack>

                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            px: 2,
                            pb: 1,
                            mt: 1
                        }}
                    >
                        {/* Left: Reactions and Save */}


                    </Box>

                </Stack>
            </CardContent>
        </Card>
    )

}
