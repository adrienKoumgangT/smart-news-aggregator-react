



export const handleExportJSON = (rows: never[], filename = 'data-grid-export.json') => {
    const json = JSON.stringify(rows, null, 4); // Pretty-print
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url); // Clean up
};

