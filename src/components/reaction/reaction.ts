import { type ReactNode } from "react";
import { allReactionOptions, type ReactionItem } from "./reactions.tsx";



export type ReactionType = 'like' | 'dislike' | 'love' | 'laugh' | 'wow' | 'sad' | 'angry';

export interface ReactionSummaryModel {
    like: number;
    dislike: number;
    love: number;
    laugh: number;
    wow: number;
    sad: number;
    angry: number;
}

export interface ReactionModel {
    user_id: string;
    type: ReactionType;
    reacted_at: string;
}


export function getTop3Reactions(summary: ReactionSummaryModel): [ReactionType, number][] {
    return Object.entries(summary)
        // .filter(([_, count]) => count > 0) // keep only positive counts
        .sort((a, b) => b[1] - a[1])       // sort descending by count
        .slice(0, 3) as [ReactionType, number][];
}

export function getTop3ReactionIcons(
    reactionOptions: Partial<{ [key in ReactionType]: ReactionItem }>,
    summary: ReactionSummaryModel
): ReactNode[] {
    const options = reactionOptions || allReactionOptions;

    return Object.entries(summary)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .flatMap(([type]) => {
            const reaction = options[type as ReactionType];
            return reaction ? [reaction.icon] : [];
        });
}

export function getReactionKeys(reactionOptions: Partial<{ [key in ReactionType]: ReactionItem }>): ReactionType[] {
    return (Object.keys(reactionOptions) as Array<keyof typeof reactionOptions>)
        .filter((key): key is ReactionType => key in reactionOptions);
}