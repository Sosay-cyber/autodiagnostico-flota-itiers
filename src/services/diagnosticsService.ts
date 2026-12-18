import { APPS_SCRIPT_URL, SESSION_KEY, STORAGE_KEY } from "../config";
import type {
  AnswerValue,
  ContactSubmission,
  DiagnosticRecord,
} from "../types";
import { calculateScore, generateDemoRecords, getMaturityLevel } from "../utils/scoring";

export function isRemoteMode(): boolean {
  return APPS_SCRIPT_URL.trim().length > 0;
}

export function createSessionId(): string {
  const randomPart =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `it-${randomPart}`;
}

export function getOrCreateSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing && existing.trim().length > 0) {
      return existing;
    }
    const created = createSessionId();
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return createSessionId();
  }
}

export function resetSessionId(): string {
  const created = createSessionId();
  try {
    localStorage.setItem(SESSION_KEY, created);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
  return created;
}

function readLocalRecords(): DiagnosticRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is DiagnosticRecord =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as DiagnosticRecord).sessionId === "string" &&
        typeof (item as DiagnosticRecord).score === "number" &&
        Array.isArray((item as DiagnosticRecord).answers),
    );
  } catch {
    return [];
  }
}

function writeLocalRecords(records: DiagnosticRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}

export async function saveDiagnosticResult(
  sessionId: string,
  answers: AnswerValue[],
): Promise<DiagnosticRecord> {
  const score = calculateScore(answers);
  const levelDef = getMaturityLevel(score);
  const record: DiagnosticRecord = {
    sessionId,
    timestamp: new Date().toISOString(),
    answers: [...answers],
    score,
    level: levelDef.level,
    levelName: levelDef.name,
    contactSubmitted: false,
    isDemo: false,
  };

  // Always keep a local backup copy for immediate UX resilience
  const existing = readLocalRecords();
  const idx = existing.findIndex((item) => item.sessionId === sessionId);
  if (idx >= 0) {
    existing[idx] = { ...existing[idx], ...record };
  } else {
    existing.push(record);
  }
  writeLocalRecords(existing);

  if (isRemoteMode()) {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "saveResult",
        sessionId: record.sessionId,
        timestamp: record.timestamp,
        puntaje: record.score,
        nivel: record.level,
        nombreNivel: record.levelName,
        respuestas: record.answers,
      }),
    });
    if (!response.ok) {
      throw new Error("No se pudo registrar el resultado en el servidor.");
    }
  }

  return record;
}

export async function saveDiagnosticContact(
  record: DiagnosticRecord,
  contact: ContactSubmission,
): Promise<DiagnosticRecord> {
  const updated: DiagnosticRecord = {
    ...record,
    company: contact.company.trim(),
    email: contact.email.trim(),
    fleetUnits: contact.fleetUnits,
    contactSubmitted: true,
  };

  const existing = readLocalRecords();
  const idx = existing.findIndex((item) => item.sessionId === updated.sessionId);
  if (idx >= 0) {
    existing[idx] = updated;
  } else {
    existing.push(updated);
  }
  writeLocalRecords(existing);

  if (isRemoteMode()) {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        action: "saveContact",
        sessionId: updated.sessionId,
        empresa: updated.company,
        email: updated.email,
        unidades: updated.fleetUnits ?? "",
        puntaje: updated.score,
        nivel: updated.level,
        nombreNivel: updated.levelName,
        respuestas: updated.answers,
      }),
    });
    if (!response.ok) {
      throw new Error("No se pudo enviar el diagnóstico a tu correo.");
    }
  }

  return updated;
}

function normalizeRemoteRecord(raw: Record<string, unknown>, idx: number): DiagnosticRecord {
  const rawAnswers = Array.isArray(raw.respuestas)
    ? raw.respuestas
    : Array.isArray(raw.answers)
      ? raw.answers
      : [];
  const answers = rawAnswers
    .slice(0, 10)
    .map((val) => {
      const n = Number(val);
      return (n >= 0 && n <= 3 ? Math.round(n) : 0) as AnswerValue;
    });
  const scoreRaw = Number(raw.puntaje ?? raw.score);
  const score = Number.isFinite(scoreRaw) ? scoreRaw : calculateScore(answers);
  const levelDef = getMaturityLevel(score);
  const unitsVal = raw.unidades ?? raw.fleetUnits;
  const parsedUnits =
    unitsVal === "" || unitsVal === null || unitsVal === undefined
      ? null
      : Number.isFinite(Number(unitsVal))
        ? Number(unitsVal)
        : null;

  return {
    sessionId: String(raw.sessionId ?? `remote-${idx}`),
    timestamp: String(raw.timestamp ?? raw.fecha ?? new Date().toISOString()),
    answers,
    score,
    level: levelDef.level,
    levelName: String(raw.nombreNivel ?? raw.levelName ?? levelDef.name),
    company: raw.empresa ? String(raw.empresa) : raw.company ? String(raw.company) : undefined,
    email: raw.email ? String(raw.email) : undefined,
    fleetUnits: parsedUnits,
    contactSubmitted: Boolean(raw.email),
    isDemo: false,
  };
}

export async function fetchAllRecords(): Promise<DiagnosticRecord[]> {
  if (!isRemoteMode()) {
    return readLocalRecords();
  }

  const response = await fetch(APPS_SCRIPT_URL, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error("No se pudieron actualizar los datos de la sala.");
  }

  const data: unknown = await response.json();
  let rawList: unknown[] = [];

  if (Array.isArray(data)) {
    rawList = data;
  } else if (data && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    if (Array.isArray(obj.records)) {
      rawList = obj.records;
    } else if (Array.isArray(obj.results)) {
      rawList = obj.results;
    } else if (Array.isArray(obj.data)) {
      rawList = obj.data;
    }
  }

  return rawList
    .filter((item): item is Record<string, unknown> => typeof item === "object" && item !== null)
    .map(normalizeRemoteRecord);
}

export function addDemoRecordsLocal(): DiagnosticRecord[] {
  const existing = readLocalRecords().filter((record) => !record.isDemo);
  const demo = generateDemoRecords();
  const next = [...existing, ...demo];
  writeLocalRecords(next);
  return next;
}

export function clearDemoRecordsLocal(): DiagnosticRecord[] {
  const next = readLocalRecords().filter((record) => !record.isDemo);
  writeLocalRecords(next);
  return next;
}
