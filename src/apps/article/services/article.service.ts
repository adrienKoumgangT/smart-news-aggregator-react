import API from "../../../api/axios.ts";
import type {ArticleListType, ArticleSimpleType, ArticleSourceType, ArticleType} from "../types/article.type.ts";
import type {IDListType} from "../../../types/id.type.ts";


const resourceUrl = '/article';

const resourceArticleSourceUrl = '/article/source';


export const ArticleService = {

    uploadCSV: (source: string, form: FormData) => API.post(
        `${resourceUrl}/upload-csv/${source}`,
        form,
        {
            headers: { "Content-Type": "multipart/form-data" }, // axios sets this, but explicit is fine
        }
    ),

    uploadCommentCSV: (idArticle: string, form: FormData) => API.post(
        `${idArticle}/comment/upload-csv`,
        form,
        {
            headers: { "Content-Type": "multipart/form-data" }, // axios sets this, but explicit is fine
        }
    ),

    getTags: () => API.get<string[]>(`${resourceUrl}/tags`),
    getIds: () => API.get<string[]>(`${resourceUrl}/ids`),
    getIdsPaginated: (params: {page: number; pageSize: number}) => API.get<IDListType>(`${resourceUrl}/ids/list`, {params}),
    getIdsMe: (params: {page: number; pageSize: number}) => API.get<IDListType>(`${resourceUrl}/ids/me`, {params}),

    getList: (params: {page: number; pageSize: number}) => API.get<ArticleListType>(`${resourceUrl}/list`, {params}),

    getArticle: (idArticle: string) => API.get<ArticleType>(`${resourceUrl}/${idArticle}`),
    getArticleSimple: (idArticle: string) => API.get<ArticleSimpleType>(`${resourceUrl}/${idArticle}/simple`),

    getArticleComment: (idArticle: string) => API.get(`${resourceUrl}/${idArticle}/comment`),
    getArticleCommentMore: (idArticle: string, idComment: string) => API.get(`${resourceUrl}/${idArticle}/comment/${idComment}`),
    getArticleCommentReplies: (idArticle: string, idComment: string, cursor?: string) => API.get(`${resourceUrl}/${idArticle}/comment/${idComment}/replies`, {params: {cursor}}),

    putArticle: (idArticle: string, article: ArticleType) => API.put<ArticleType>(`${resourceUrl}/${idArticle}`, article),

    postArticle: (article: ArticleType) => API.post(`${resourceUrl}`, article),

    deleteArticle: (idArticle: string) => API.delete(`${resourceUrl}/${idArticle}`),


    getSources: () => API.get<ArticleSourceType[]>(`${resourceArticleSourceUrl}`),

    postSource: (articleSource: ArticleSourceType) => API.post<ArticleSourceType>(`${resourceArticleSourceUrl}`, articleSource),

    getSource: (idArticleSource: string) => API.get<ArticleSourceType>(`${resourceArticleSourceUrl}/${idArticleSource}`),

    putSource: (idArticleSource: string, articleSource: ArticleSourceType) => API.put<ArticleSourceType>(`${resourceArticleSourceUrl}/${idArticleSource}`,articleSource),

    deleteSource: (idArticleSource: string) => API.delete(`${resourceArticleSourceUrl}/${idArticleSource}`),
}
