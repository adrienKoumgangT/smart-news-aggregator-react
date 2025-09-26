import { type JSX } from "react";
import FavoriteIcon from '@mui/icons-material/Favorite';
import ThumbUpIcon from '@mui/icons-material/ThumbUp';
import ThumbDownIcon from '@mui/icons-material/ThumbDown';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import EmojiEventsIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentDissatisfiedIcon from '@mui/icons-material/SentimentDissatisfied';
import SentimentVeryDissatisfiedIcon from '@mui/icons-material/SentimentVeryDissatisfied';
import type { ReactionType } from "./reaction.ts";


export interface ReactionItem {
    label: string;
    icon: JSX.Element,
    color: string
}

export const allReactionOptions: { [key in ReactionType]: ReactionItem } = {
    like:    { label: 'Like',     color: '#1976d2',    icon: <ThumbUpIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    dislike: { label: 'Dislike',  color: '#9e9e9e',    icon: <ThumbDownIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    love:    { label: 'Love',     color: '#e91e63',    icon: <FavoriteIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    laugh:   { label: 'Laugh',    color: '#fbc02d',    icon: <EmojiEmotionsIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    wow:     { label: 'Wow',      color: '#ff9800',    icon: <EmojiEventsIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    sad:     { label: 'Sad',      color: '#2196f3',    icon: <SentimentDissatisfiedIcon fontSize="small" sx={{ mr: 0.5 }} /> },
    angry:   { label: 'Angry',    color: '#f44336',    icon: <SentimentVeryDissatisfiedIcon fontSize="small" sx={{ mr: 0.5 }} /> }
};
