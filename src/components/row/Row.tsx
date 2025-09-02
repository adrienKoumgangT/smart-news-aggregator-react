import React from "react";
import {
    Box,
    Stack,
    Typography
} from "@mui/material";


type RowProps = {
    label: React.ReactNode;
    value: string | number | boolean | React.ReactNode;
};

export default function Row({ label, value }: RowProps) {
    const isPrimitive =
        typeof value === "string" || typeof value === "number" || typeof value === "boolean";

    return (
        <Stack direction="row" spacing={2}>
            {/* Make label a div so it's never a <p> */}
            <Typography component="div" sx={{ width: 140 }} color="text.secondary" variant="body2">
                {label}
            </Typography>

            {/* Value container is a div; if value is primitive, render inline text as <span> */}
            <Box sx={{ flex: 1 }}>
                {isPrimitive ? (
                    <Typography component="span" variant="body1">
                        {String(value)}
                    </Typography>
                ) : (
                    value // already a React element (Stack/Grid/Chip/etc.)
                )}
            </Box>
        </Stack>
    );
}
