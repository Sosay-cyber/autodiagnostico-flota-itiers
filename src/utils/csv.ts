import type { DiagnosticRecord } from "../types";

function escapeCsvCell(value: string | number | null | undefined): string {
  const stringValue = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

export function buildCsvContent(records: ReadonlyArray<DiagnosticRecord>): string {
  const questionHeaders = Array.from({ length: 10 }, (_, idx) => `P${idx + 1}`);
  const headers = [
    "sessionId",
    "fecha",
    "empresa",
    "email",
    "unidades",
    "puntaje",
    "nivel",
    "nombre_nivel",
    "es_demo",
    ...questionHeaders,
  ];

  const rows = records.map((record) => [
    record.sessionId,
    record.timestamp,
    record.company ?? "",
    record.email ?? "",
    record.fleetUnits ?? "",
    record.score,
    record.level,
    record.levelName,
    record.isDemo ? "si" : "no",
    ...Array.from({ length: 10 }, (_, idx) => record.answers[idx] ?? ""),
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return "\uFEFF" + lines.join("\r\n");
}

export function downloadCsvFile(records: ReadonlyArray<DiagnosticRecord>): void {
  const content = buildCsvContent(records);
  const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute("download", `diagnostico-madurez-flota-itiers-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
