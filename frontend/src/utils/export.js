export function exportCSV(filename, rows) {
  if (!rows || rows.length === 0) {
    alert("No hay datos para exportar.");
    return;
  }

  const headers = Object.keys(rows[0]);

  const csvRows = [];

  csvRows.push(headers.join(","));

  rows.forEach((row) => {
    const values = headers.map((header) => {
      const value = row[header] ?? "";
      const safeValue = String(value).replaceAll('"', '""');
      return `"${safeValue}"`;
    });

    csvRows.push(values.join(","));
  });

  const csv = csvRows.join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

export function exportPrintablePDF(title, html) {
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    alert("El navegador bloqueó la ventana emergente.");
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${title}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 24px;
            color: #111827;
          }

          h1 {
            margin-bottom: 16px;
            font-size: 24px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 16px;
          }

          th,
          td {
            border: 1px solid #d1d5db;
            padding: 8px;
            text-align: left;
            font-size: 12px;
          }

          th {
            background: #f3f4f6;
          }

          .material-symbols-outlined {
            display: none;
          }

          button {
            display: none;
          }
        </style>
      </head>

      <body>
        <h1>${title}</h1>
        ${html}
      </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}