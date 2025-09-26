import type { PaginationType } from "../../../types/pagination.type.ts";


export interface ArticleSourceType {

    idArticleSource?: string;

    name: string;

    description?: string;

}

export interface ReactionCountType {

    like: number;
    love: number;
    haha: number;
    wow: number;
    sad: number;
    angry: number;

}

export interface EmbeddedCommentType {

    idComment?: string;

    title?: string;
    content: string;

    idAuthor?: string;
    authorName?: string;

    depth?: number;

    reactionCount: ReactionCountType;

    replyCount?: number;
    hasMoreReplies?: boolean;

}

export interface ArticleSimpleType {

    idArticle?: string;

    articleSource: string;

    externArticleId?: string;

    title: string;

    subTitle?: string;

    description?: string;

    content: string;

    source?: string;

    webUrl?: string;

    publicationDate?: number;

    imageUrl: string;

    tags: string[];

    reactionCount: ReactionCountType;

    createdAt: number;

    updatedAt: number;

}

export interface ArticleType extends ArticleSimpleType {

    comments: EmbeddedCommentType[];

}

export interface ArticleListType {

    articles: ArticleType[];
    pagination: PaginationType;

}

