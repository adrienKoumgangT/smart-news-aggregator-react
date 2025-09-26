import Avatar from "@mui/material/Avatar";
import type {AuthorView} from "../../../types/author.type.ts";


export default function NotificationAvatar(props: {author: AuthorView}) {
    return (
        <Avatar
            key={props.author.user_id}
            alt={props.author.name}
            src={props.author.image_url}
            sx={{ width: 36, height: 36 }}
        />
    );
}