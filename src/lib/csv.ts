/**
 * Parser CSV simples — sem dep externa.
 * Suporta:
 *   - Vírgula como delimitador
 *   - Aspas duplas pra escapar vírgula dentro de campo
 *   - Aspas duplas duplicadas dentro de campo escapado ("") = "
 *   - CRLF e LF
 */

export type CsvRow = string[];

export function parseCsv(text: string): CsvRow[] {
  const rows: CsvRow[] = [];
  let cur: CsvRow = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const c = text[i];

    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }

    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }

    if (c === ",") {
      cur.push(field);
      field = "";
      i++;
      continue;
    }

    if (c === "\r") {
      i++;
      continue;
    }

    if (c === "\n") {
      cur.push(field);
      rows.push(cur);
      cur = [];
      field = "";
      i++;
      continue;
    }

    field += c;
    i++;
  }

  // último campo / linha sem quebra final
  if (field !== "" || cur.length > 0) {
    cur.push(field);
    rows.push(cur);
  }

  return rows.filter((r) => r.length > 0 && r.some((c) => c.trim() !== ""));
}

/**
 * Detecta se a 1ª linha parece ser cabeçalho (ex: "name,phone,email").
 */
export function hasCsvHeader(rows: CsvRow[]): boolean {
  if (rows.length === 0) return false;
  const first = rows[0].map((c) => c.toLowerCase().trim());
  const keywords = ["name", "nome", "phone", "telefone", "email", "e-mail", "source", "origem", "tags"];
  return first.some((c) => keywords.includes(c));
}
