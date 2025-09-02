import {styled} from "@mui/material/styles";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";


export const SyledCard = styled(Card)(({ theme }) => ({
    display: 'flex',
    flexDirection: 'column',
    padding: 0,
    // height: '100%',
    backgroundColor: (theme.vars || theme).palette.background.paper,
    // maxWidth: '600px',         // 👈 cap width for large screens
    // minWidth: '400px',         // 👈 optional, ensure good min size
    // margin: '0 auto',          // 👈 center horizontally
    // width: '500px',             // 👈 let it shrink for small screens
    // minWidth: 500,
    width: '500px',
    '&:hover': {
        backgroundColor: 'transparent',
        // cursor: 'pointer',
    },
    '&:focus-visible': {
        outline: '3px solid',
        outlineColor: 'hsla(210, 98%, 48%, 0.5)',
        outlineOffset: '2px',
    },
}));


export const SyledCardContent = styled(CardContent)({
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    padding: 10,
    flexGrow: 1,
    '&:last-child': {
        paddingBottom: 16,
    },
});


export const StyledTypography = styled(Typography)({
    display: '-webkit-box',
    // WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 2,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
});

