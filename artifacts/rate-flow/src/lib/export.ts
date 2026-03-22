/**
 * Utility to export an array of objects to a CSV file
 */
export function exportToCsv(filename: string, rows: any[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const cellString = cell === null || cell === undefined ? "" : String(cell);
          // Escape quotes and wrap in quotes to handle commas inside data
          return `"${cellString.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
