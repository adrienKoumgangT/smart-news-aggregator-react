import {useCallback, useEffect, useRef, useState} from 'react';
import { useParams } from 'react-router-dom';
import { Box, Typography, Stack } from "@mui/material";
import Header from "../../components/layout/navbar/Header.tsx";
import {ArticlesRouting} from "./routes/routes.ts";


export default function ArticlePage() {
    const { idArticle } = useParams();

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

                <Box>
                    <Typography variant="h1"  align="center">Article {idArticle} Details</Typography>
                </Box>
            </Stack>
        </Box>
    );
}
