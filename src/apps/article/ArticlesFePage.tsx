import { useCallback, useEffect, useRef, useState } from 'react';
import {
    Box,
    Card,
    CardContent,
    Stack,
    Typography,
    Skeleton,
} from "@mui/material";
import Header from "../../components/layout/navbar/Header.tsx";
import type { ArticleSimpleType } from "./types/article.type.ts";
import { ArticleService } from "./services/article.service.ts";
import ArticleCard from "./components/ArticleCard.tsx";
import type { PaginationType } from "../../types/pagination.type.ts";

const PAGE_SIZE = 30;
const BATCH_SIZE = 7;

export default function ArticlesFePage() {
    const [articleIds, setArticleIds] = useState<string[]>([]);
    const [articles, setArticles] = useState<ArticleSimpleType[]>([]);
    const [loadingIds, setLoadingIds] = useState(false);
    const [loadingCount, setLoadingCount] = useState(0);
    const [pagination, setPagination] = useState<PaginationType | null>(null);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const articleIdsRef = useRef<string[]>([]);
    const paginationRef = useRef<PaginationType | null>(null);
    const batchLockRef = useRef(false);
    const sentinelRef = useRef<HTMLDivElement | null>(null);
    const initialLoadDoneRef = useRef(false);

    useEffect(() => {
        articleIdsRef.current = articleIds;
    }, [articleIds]);

    useEffect(() => {
        paginationRef.current = pagination;
    }, [pagination]);

    const setIdsAndRef = useCallback(
        (value: string[] | ((prev: string[]) => string[])) => {
            setArticleIds(prev => {
                const next = typeof value === "function" ? (value as (prev: string[]) => string[])(prev) : value;
                articleIdsRef.current = next;
                return next;
            });
        },
        []
    );

    const loadPage = useCallback(async (p: number) => {
        if (loadingIds) return;
        setLoadingIds(true);
        setError(null);

        try {
            const res = await ArticleService.getIdsMe({ page: p, pageSize: PAGE_SIZE });

            // Works whether ArticleService returns AxiosResponse or plain data
            const payload = (res && typeof res === 'object' && 'data' in res) ? res.data : res;

            const ids: string[] = payload?.ids ?? [];
            const pg: PaginationType = payload?.pagination;

            setIdsAndRef(prev => [...prev, ...ids]);
            setPagination(pg);
            setPage(p);

            const loadedAfterThisPage = (pg.page + 1) * pg.pageSize;
            const morePages = loadedAfterThisPage < pg.total;
            setHasMore(morePages || ids.length > 0);
        } catch (err) {
            console.error(err);
            setError("Failed to load articles");
        } finally {
            setLoadingIds(false);
        }
    }, [loadingIds, setIdsAndRef]);

    const ensureIds = useCallback(async (need: number) => {
        if (articleIdsRef.current.length >= need) return;

        const pg = paginationRef.current;
        if (!pg) {
            await loadPage(0);
            return;
        }

        const loadedCount = (pg.page + 1) * pg.pageSize;
        const hasNextPage = loadedCount < pg.total;
        if (hasNextPage && !loadingIds) {
            await loadPage(page + 1);
        }
    }, [loadPage, loadingIds, page]);

    const popIds = useCallback((count: number): string[] => {
        const src = articleIdsRef.current;
        if (!src || src.length === 0) return [];

        const taken = src.slice(0, count);
        // write back the remainder and keep the ref in sync
        setIdsAndRef(src.slice(count));
        return taken;
    }, [setIdsAndRef]);

    const fetchBatch = useCallback(async () => {
        if (batchLockRef.current) return;
        if (!hasMore && articleIdsRef.current.length === 0) return;

        batchLockRef.current = true;
        let currentIds: string[] = [];

        try {
            // Check if we need to load the first page
            if (!paginationRef.current && !loadingIds && articleIdsRef.current.length === 0) {
                await loadPage(0);
                // After loading first page, check if we have IDs to process
                if (articleIdsRef.current.length > 0) {
                    currentIds = popIds(BATCH_SIZE).filter(Boolean);
                } else {
                    batchLockRef.current = false;
                    return;
                }
            } else {
                // We already have pagination data or IDs, proceed normally
                await ensureIds(BATCH_SIZE);
                currentIds = popIds(BATCH_SIZE).filter(Boolean);
                // currentIds will have the IDs immediately, so your Promise.allSettled() runs and pushes articles.
            }

            if (currentIds.length === 0) {
                const pg = paginationRef.current;
                if (pg) {
                    const loaded = (pg.page + 1) * pg.pageSize;
                    const morePages = loaded < pg.total;
                    setHasMore(morePages || articleIdsRef.current.length > 0);
                } else {
                    setHasMore(false);
                }
                batchLockRef.current = false;
                return;
            }

            setLoadingCount(c => c + currentIds.length);

            const results = await Promise.allSettled(
                currentIds.map(async (id) => {
                    const r = await ArticleService.getArticleSimple(id);
                    const payload = (r && typeof r === 'object' && 'data' in r) ? r.data : r;
                    return payload as ArticleSimpleType;
                })
            );

            const failures = results.filter(r => r.status === 'rejected') as PromiseRejectedResult[];
            if (failures.length) {
                console.warn('Some article fetches failed:', failures[0].reason);
            }

            const ok = results
                .filter((r): r is PromiseFulfilledResult<ArticleSimpleType> => r.status === "fulfilled")
                .map(r => r.value);

            if (ok.length > 0) {
                setArticles(prev => [...prev, ...ok]);
            }

            const pg = paginationRef.current;
            const loaded = pg ? (pg.page + 1) * pg.pageSize : 0;
            const morePages = pg ? loaded < pg.total : true;
            setHasMore(morePages || articleIdsRef.current.length > 0);
        } catch (error) {
            console.error("Error fetching batch:", error);
            setError("Failed to load some articles");

            // If there was an error, put the IDs back in the queue
            if (currentIds.length > 0) {
                // setArticleIds(prev => [...currentIds, ...prev]);
                setIdsAndRef(prev => [...currentIds, ...prev]);
            }
        } finally {
            setLoadingCount(c => Math.max(0, c - currentIds.length));
            batchLockRef.current = false;
        }
    }, [hasMore, loadingIds, loadPage, popIds, ensureIds, setIdsAndRef]);

    // Initial load - run only once on mount
    useEffect(() => {
        if (initialLoadDoneRef.current) return;
        initialLoadDoneRef.current = true;
        void loadPage(0);
    }, [loadPage]);

    // Auto-fetch batches when articleIds are available (after initial load)
    useEffect(() => {
        // after initial load, when we have some IDs and we're not loading IDs, pull first batch
        if (articleIds.length > 0 && !batchLockRef.current && !loadingIds) {
            void fetchBatch();
        }
    }, [articleIds, loadingIds, fetchBatch]);

    // Intersection observer for infinite scroll
    useEffect(() => {
        if (!paginationRef.current) return;
        const node = sentinelRef.current;
        if (!node) return;

        let active = true;
        const io = new IntersectionObserver((entries) => {
            if (!active) return;
            if (entries[0].isIntersecting && hasMore && !loadingIds) {
                void fetchBatch();
            }
        }, { rootMargin: "600px 0px" });

        io.observe(node);
        return () => { active = false; io.disconnect(); };
    }, [fetchBatch, hasMore, loadingIds, pagination]); // <-- add pagination



    return (
        <Box>
            <Stack
                spacing={2}
                sx={{
                    alignItems: 'center',
                    mt: { xs: 8, md: 0 },
                }}
            >
                <Header past={[]} current={"Articles"} />

                <Box sx={{ p: { xs: 1, md: 2 } }}>
                    <Typography variant="h5" sx={{ mb: 2 }}>Articles Feed</Typography>

                    <Stack spacing={2}>
                        {articles.length === 0 && !loadingIds && !loadingCount && articleIds.length === 0 && !hasMore ? (
                            <Box>
                                <Typography variant="h1" align="center">No Articles</Typography>
                            </Box>
                        ) : (
                            <Box>
                                <Stack spacing={3}>
                                    {articles.map((article: ArticleSimpleType) => (
                                        <Box key={article.idArticle}>
                                            <ArticleCard article={article} />
                                        </Box>
                                    ))}
                                </Stack>
                            </Box>
                        )}

                        {loadingCount > 0 &&
                            Array.from({ length: Math.min(loadingCount, BATCH_SIZE) }).map((_, i) => (
                                <Card key={`sk-${i}`}>
                                    <CardContent>
                                        <Skeleton variant="text" width="60%" />
                                        <Skeleton variant="rectangular" height={180} sx={{ my: 1 }} />
                                        <Skeleton variant="text" width="40%" />
                                    </CardContent>
                                </Card>
                            ))}

                        {loadingIds && (
                            <Card>
                                <CardContent>
                                    <Skeleton variant="text" width="100%" />
                                    <Skeleton variant="text" width="50%" />
                                    <Skeleton variant="text" width="30%" />
                                </CardContent>
                            </Card>
                        )}

                        {error && <Typography color="error">{error}</Typography>}

                        <div ref={sentinelRef} style={{ height: '1px' }} />
                    </Stack>

                    <Stack alignItems="center" sx={{ mt: 2 }}>
                        {!hasMore && articleIds.length === 0 && articles.length > 0 && (
                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                End of feed.
                            </Typography>
                        )}
                    </Stack>
                </Box>
            </Stack>
        </Box>
    );
}