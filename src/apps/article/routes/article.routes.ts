import type { AppRouteType } from "../../../types/app.route.type.ts";
import ArticlesPage from "../ArticlesPage.tsx";
import ArticlePage from "../ArticlePage.tsx";
import ArticleSourcesPage from "../ArticleSourcesPage.tsx";
import ArticleSourcePage from "../ArticleSourcePage.tsx";
import ArticlesFePage from "../ArticlesFePage.tsx";
import ArticleFePage from "../ArticleFePage.tsx";


export const ROUTES_ARTICLES = {
    articles_sources: '/apps/admin/articles/sources',
    articles_source: '/apps/admin/articles/sources/:idArticleSource',

    articles: '/apps/admin/articles',
    article: '/apps/admin/articles/:idArticle',

    articles_fe: '/apps/article',
    article_fe: '/apps/article/:idArticle',
}

export const ArticlesRouting = {

    pathArticlesSources: () => ROUTES_ARTICLES.articles_sources,
    pathArticleSource: (idArticleSource: string) => `${ROUTES_ARTICLES.articles_sources}/${idArticleSource}`,

    pathArticles: () => ROUTES_ARTICLES.articles,
    pathArticle: (idArticle: string) => `${ROUTES_ARTICLES.articles}/${idArticle}`,

    pathArticlesFe: () => ROUTES_ARTICLES.articles_fe,
    pathArticleFe: (idArticle: string) => `${ROUTES_ARTICLES.articles_fe}/${idArticle}`,

}

export const appRoutesArticles: AppRouteType[] = [
    {
        path: ROUTES_ARTICLES.articles_sources,
        requiresAuth: true,
        element: ArticleSourcesPage
    },
    {
        path: ROUTES_ARTICLES.articles_source,
        requiresAuth: true,
        element: ArticleSourcePage
    },
    {
        path: ROUTES_ARTICLES.articles,
        requiresAuth: true,
        element: ArticlesPage
    },
    {
        path: ROUTES_ARTICLES.article,
        requiresAuth: true,
        element: ArticlePage
    },
    {
        path: ROUTES_ARTICLES.articles_fe,
        requiresAuth: true,
        element: ArticlesFePage
    },
    {
        path: ROUTES_ARTICLES.article_fe,
        requiresAuth: true,
        element: ArticleFePage
    },
]