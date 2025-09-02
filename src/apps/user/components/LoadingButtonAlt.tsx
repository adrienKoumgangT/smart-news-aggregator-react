import React from "react";
import { Button, CircularProgress } from "@mui/material";


interface LoadingButtonProps {
    loading?: boolean;
    children: React.ReactNode;
    [key: string]: any; // pass-through props (variant, onClick, etc.)
}

function LoadingButtonAlt({ loading = false, children, ...props }: LoadingButtonProps) {
    return (
        <Button
            {...props}
            disabled={loading || props.disabled}
            startIcon={
                loading ? <CircularProgress color="inherit" size={18} /> : props.startIcon
            }
        >
            {children}
        </Button>
    );
}

export default LoadingButtonAlt;
