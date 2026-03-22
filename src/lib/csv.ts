type CsvValue = string | number;

function escapeCsvValue(value: CsvValue): string {
    return `"${String(value).replace(/"/g, '""')}"`;
}

export function downloadCsv(
    fileName: string,
    headers: string[],
    rows: CsvValue[][]
): void {
    if (typeof window === "undefined") {
        return;
    }

    const csv = [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\n");

    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = window.document.createElement("a");

    link.href = url;
    link.download = fileName;
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
}
