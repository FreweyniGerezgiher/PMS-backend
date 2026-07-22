function toCsv(rows) {
  if (!rows || rows.length === 0) {
    return "";
  }

  const headers = Object.keys(rows[0]);
  const escapeValue = (value) => {
    if (value === null || value === undefined) {
      return "";
    }
    const str = String(value).replace(/"/g, '""');
    if (str.includes(",") || str.includes("\n") || str.includes('"')) {
      return `"${str}"`;
    }
    return str;
  };

  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeValue(row[h])).join(","));
  }

  return `${lines.join("\n")}\n`;
}

function toSimplePdfBuffer(title, rows) {
  const contentLines = [title, "", ...rows.map((r) => JSON.stringify(r))];
  const text = contentLines.join("\n");
  const body = `BT /F1 10 Tf 50 750 Td (${text.replace(/[()]/g, "")}) Tj ET`;

  const pdf = `%PDF-1.1\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Count 1 /Kids [3 0 R] >> endobj\n3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n4 0 obj << /Length ${body.length} >> stream\n${body}\nendstream endobj\n5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000122 00000 n \n0000000278 00000 n \n0000000380 00000 n \ntrailer << /Size 6 /Root 1 0 R >>\nstartxref\n460\n%%EOF`;

  return Buffer.from(pdf, "utf8");
}

module.exports = {
  toCsv,
  toSimplePdfBuffer
};
