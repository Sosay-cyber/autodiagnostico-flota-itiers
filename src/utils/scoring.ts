import { MATURITY_LEVELS, QUESTIONS, TOTAL_QUESTIONS } from "../data/assessment";
import type {
  AnswerValue,
  ContactValidationResult,
  DiagnosticRecord,
  LevelDistributionItem,
  MaturityLevelDefinition,
  QuestionAverageItem,
  RoomSummary,
} from "../types";

export function calculateScore(answers: ReadonlyArray<AnswerValue | null>): number {
  let total = 0;
  for (const answer of answers) {
    if (answer !== null && answer >= 0 && answer <= 3) {
      total += answer;
    }
  }
  return total;
}

export function getMaturityLevel(score: number): MaturityLevelDefinition {
  const clamped = Math.max(0, Math.min(TOTAL_QUESTIONS * 3, Math.round(score)));
  const found = MATURITY_LEVELS.find(
    (item) => clamped >= item.minScore && clamped <= item.maxScore,
  );
  return found ?? MATURITY_LEVELS[0];
}

export function computeRoomSummary(records: ReadonlyArray<DiagnosticRecord>): RoomSummary {
  const totalParticipants = records.length;
  const demoCount = records.filter((record) => record.isDemo).length;

  const counts = new Map<number, number>([
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
  ]);

  let scoreSum = 0;
  for (const record of records) {
    scoreSum += record.score;
    const levelDef = getMaturityLevel(record.score);
    counts.set(levelDef.level, (counts.get(levelDef.level) ?? 0) + 1);
  }

  const distribution: LevelDistributionItem[] = MATURITY_LEVELS.map((def) => {
    const count = counts.get(def.level) ?? 0;
    const percentage =
      totalParticipants > 0 ? Math.round((count / totalParticipants) * 100) : 0;
    return {
      level: def.level,
      name: def.name,
      label: `Nivel ${def.level}: ${def.name}`,
      range: `${def.minScore}–${def.maxScore} pts`,
      count,
      percentage,
      barColor: def.barColor,
    };
  });

  const averageScore =
    totalParticipants > 0 ? Math.round((scoreSum / totalParticipants) * 10) / 10 : 0;

  return {
    totalParticipants,
    averageScore,
    distribution,
    demoCount,
  };
}

export function computeQuestionAverages(
  records: ReadonlyArray<DiagnosticRecord>,
): QuestionAverageItem[] {
  const rawStats = QUESTIONS.map((question, index) => {
    let sum = 0;
    let answeredCount = 0;
    for (const record of records) {
      const value = record.answers[index];
      if (typeof value === "number" && value >= 0 && value <= 3) {
        sum += value;
        answeredCount += 1;
      }
    }
    const rawAverage = answeredCount > 0 ? sum / answeredCount : 0;
    return {
      id: question.id,
      shortLabel: `P${question.id}`,
      text: question.text,
      rawAverage,
      average: Math.round(rawAverage * 10) / 10,
      answeredCount,
    };
  });

  const hasResponses = rawStats.some((item) => item.answeredCount > 0);
  const lowestIds = new Set<number>();

  if (hasResponses) {
    const ranked = [...rawStats]
      .filter((item) => item.answeredCount > 0)
      .sort((a, b) => {
        if (a.rawAverage !== b.rawAverage) {
          return a.rawAverage - b.rawAverage;
        }
        return a.id - b.id;
      });
    for (const item of ranked.slice(0, 2)) {
      lowestIds.add(item.id);
    }
  }

  return rawStats.map((item) => ({
    id: item.id,
    shortLabel: item.shortLabel,
    text: item.text,
    average: item.average,
    answeredCount: item.answeredCount,
    isLowest: lowestIds.has(item.id),
  }));
}

export function validateContactForm(input: {
  company: string;
  email: string;
  fleetUnitsRaw: string;
}): ContactValidationResult {
  const errors: ContactValidationResult["errors"] = {};

  if (!input.company.trim()) {
    errors.company = "Ingresá el nombre de tu empresa.";
  }

  const trimmedEmail = input.email.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = "Ingresá un correo electrónico.";
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = "Ingresá un correo electrónico válido.";
  }

  const trimmedUnits = input.fleetUnitsRaw.trim();
  if (trimmedUnits !== "") {
    const parsed = Number(trimmedUnits);
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000000) {
      errors.fleetUnits = "Ingresá un número entero mayor a 0.";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function generateDemoRecords(): DiagnosticRecord[] {
  const presetScores: ReadonlyArray<{ answers: AnswerValue[]; units: number }> = [
    { answers: [0, 0, 1, 0, 0, 1, 1, 0, 1, 0], units: 24 }, // 4 - N1
    { answers: [1, 0, 1, 1, 0, 1, 1, 0, 1, 1], units: 38 }, // 7 - N1
    { answers: [1, 1, 0, 1, 0, 0, 1, 1, 0, 1], units: 16 }, // 6 - N1
    { answers: [1, 1, 1, 2, 1, 1, 1, 1, 1, 0], units: 52 }, // 10 - N2
    { answers: [2, 1, 1, 1, 1, 1, 2, 1, 1, 1], units: 65 }, // 12 - N2
    { answers: [2, 2, 1, 2, 1, 1, 2, 1, 1, 0], units: 44 }, // 13 - N2
    { answers: [2, 2, 1, 2, 1, 2, 2, 1, 1, 1], units: 80 }, // 15 - N2
    { answers: [1, 2, 2, 2, 1, 1, 2, 1, 2, 1], units: 35 }, // 15 - N2
    { answers: [2, 2, 1, 2, 2, 1, 2, 1, 2, 1], units: 90 }, // 16 - N2
    { answers: [2, 2, 2, 2, 2, 2, 2, 2, 1, 1], units: 110 }, // 18 - N3
    { answers: [3, 2, 2, 2, 2, 2, 2, 1, 2, 2], units: 145 }, // 20 - N3
    { answers: [3, 3, 2, 2, 2, 2, 2, 2, 2, 1], units: 128 }, // 21 - N3
    { answers: [3, 3, 2, 3, 2, 2, 3, 2, 2, 2], units: 210 }, // 24 - N3
    { answers: [3, 3, 2, 3, 3, 2, 3, 2, 3, 2], units: 320 }, // 26 - N4
    { answers: [3, 3, 3, 3, 3, 2, 3, 3, 3, 3], units: 480 }, // 29 - N4
  ];

  const baseTime = Date.now() - presetScores.length * 60_000;

  return presetScores.map((preset, index) => {
    const score = calculateScore(preset.answers);
    const levelDef = getMaturityLevel(score);
    return {
      sessionId: `demo-${index + 1}-${levelDef.level}`,
      timestamp: new Date(baseTime + index * 60_000).toISOString(),
      answers: [...preset.answers],
      score,
      level: levelDef.level,
      levelName: levelDef.name,
      company: `Demo Flota ${index + 1}`,
      fleetUnits: preset.units,
      contactSubmitted: false,
      isDemo: true,
    };
  });
}
