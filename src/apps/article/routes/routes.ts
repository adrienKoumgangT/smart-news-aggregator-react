import type { AppRoute } from "../../../types/app.route.ts";
import ArticlesPage from "../ArticlesPage.tsx";
import ArticlePage from "../ArticlePage.tsx";


export const ROUTES_ARTICLES = {
    articles: '/apps/articles',
    article: '/apps/articles/:idNews',
}

export const ArticlesRouting = {

    pathArticles: () => ROUTES_ARTICLES.articles,
    pathArticle: (idArticle: string) => `${ROUTES_ARTICLES.articles}/${idArticle}`,

}

export const appRoutesArticles: AppRoute[] = [
    {
        path: ROUTES_ARTICLES.articles,
        requiresAuth: true,
        element: ArticlesPage
    },
    {
        path: ROUTES_ARTICLES.article,
        requiresAuth: true,
        element: ArticlePage
    }
]