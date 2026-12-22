import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateScore,
  computeQuestionAverages,
  computeRoomSummary,
  generateDemoRecords,
  getMaturityLevel,
  validateContactForm,
} from "./scoring";
import { buildCsvContent } from "./csv";
import { QUESTIONS } from "../data/assessment";
import type { AnswerValue } from "../types";

test("contains exactly 10 questions and excludes banned phrase", () => {
  assert.equal(QUESTIONS.length, 10);
  for (const question of QUESTIONS) {
    assert.equal(
      question.text.toLowerCase().includes("ahorro de combustible"),
      false,
      `Question ${question.id} must not use banned phrase`,
    );
  }
});

test("calculateScore sums 0-3 values accurately", () => {
  assert.equal(calculateScore([0, 0, 0, 0, 0, 0, 0, 0, 0, 0]), 0);
  assert.equal(calculateScore([3, 3, 3, 3, 3, 3, 3, 3, 3, 3]), 30);
  assert.equal(calculateScore([0, 1, 2, 3, 2, 1, 0, 3, 2, 1]), 15);
  assert.equal(calculateScore([3, null, 2, null]), 5);
});

test("getMaturityLevel maps exact boundaries 0-8, 9-16, 17-24, 25-30", () => {
  assert.equal(getMaturityLevel(0).level, 1);
  assert.equal(getMaturityLevel(0).name, "Datos dispersos");
  assert.equal(getMaturityLevel(8).level, 1);

  assert.equal(getMaturityLevel(9).level, 2);
  assert.equal(getMaturityLevel(9).name, "Datos a mano");
  assert.equal(getMaturityLevel(16).level, 2);

  assert.equal(getMaturityLevel(17).level, 3);
  assert.equal(getMaturityLevel(17).name, "Datos controlados");
  assert.equal(getMaturityLevel(24).level, 3);

  assert.equal(getMaturityLevel(25).level, 4);
  assert.equal(getMaturityLevel(25).name, "Eficiencia de flota");
  assert.equal(getMaturityLevel(30).level, 4);
});

test("computeRoomSummary computes count, average, and rounded percentages", () => {
  const empty = computeRoomSummary([]);
  assert.equal(empty.totalParticipants, 0);
  assert.equal(empty.averageScore, 0);
  assert.equal(empty.distribution.length, 4);

  const demo = generateDemoRecords();
  assert.equal(demo.length, 15);
  const summary = computeRoomSummary(demo);
  assert.equal(summary.totalParticipants, 15);
  assert.equal(summary.demoCount, 15);

  const countSum = summary.distribution.reduce((acc, item) => acc + item.count, 0);
  assert.equal(countSum, 15);
  assert.equal(summary.distribution[0].count, 3); // 4, 7, 6
  assert.equal(summary.distribution[1].count, 6); // 10, 12, 13, 15, 15, 16
  assert.equal(summary.distribution[2].count, 4); // 18, 20, 21, 24
  assert.equal(summary.distribution[3].count, 2); // 26, 29
  assert.ok(summary.averageScore > 14 && summary.averageScore < 18);
});

test("computeQuestionAverages calculates averages and marks exactly two lowest questions", () => {
  const empty = computeQuestionAverages([]);
  assert.equal(empty.length, 10);
  assert.equal(empty.filter((q) => q.isLowest).length, 0);

  const records = [
    {
      sessionId: "a",
      timestamp: "2026-12-22T12:00:00.000Z",
      answers: [3, 2, 0, 2, 1, 2, 2, 2, 2, 0] as AnswerValue[],
      score: 16,
      level: 2 as const,
      levelName: "Datos a mano",
    },
    {
      sessionId: "b",
      timestamp: "2026-12-22T12:01:00.000Z",
      answers: [3, 2, 1, 2, 1, 3, 2, 2, 2, 0] as AnswerValue[],
      score: 18,
      level: 3 as const,
      levelName: "Datos controlados",
    },
  ];

  const avgs = computeQuestionAverages(records);
  assert.equal(avgs.length, 10);
  assert.equal(avgs[0].average, 3);
  assert.equal(avgs[2].average, 0.5);
  assert.equal(avgs[9].average, 0);

  const lowestIds = avgs.filter((q) => q.isLowest).map((q) => q.id).sort((a, b) => a - b);
  assert.deepEqual(lowestIds, [3, 10]);
});

test("validateContactForm validates required company, valid email, and optional units", () => {
  const emptyRes = validateContactForm({ company: "", email: "", fleetUnitsRaw: "" });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.company);
  assert.ok(emptyRes.errors.email);
  assert.equal(emptyRes.errors.fleetUnits, undefined);

  const badEmail = validateContactForm({
    company: "Logística Sur",
    email: "no-es-un-correo",
    fleetUnitsRaw: "0",
  });
  assert.equal(badEmail.valid, false);
  assert.ok(badEmail.errors.email);
  assert.ok(badEmail.errors.fleetUnits);

  const validNoUnits = validateContactForm({
    company: "Logística Sur",
    email: "operaciones@logisticasur.com",
    fleetUnitsRaw: "",
  });
  assert.equal(validNoUnits.valid, true);

  const validWithUnits = validateContactForm({
    company: "Logística Sur",
    email: "operaciones@logisticasur.com",
    fleetUnitsRaw: "120",
  });
  assert.equal(validWithUnits.valid, true);
});

test("buildCsvContent produces valid CSV headers and escapes commas", () => {
  const answers: AnswerValue[] = [2, 2, 1, 2, 2, 2, 2, 2, 2, 1];
  const csv = buildCsvContent([
    {
      sessionId: "s-1",
      timestamp: "2026-12-18T12:00:00.000Z",
      answers,
      score: 18,
      level: 3,
      levelName: "Datos controlados",
      company: "Transporte Norte, S.A.",
      email: "equipo@norte.com",
      fleetUnits: 85,
      isDemo: false,
    },
  ]);

  assert.ok(csv.includes('"Transporte Norte, S.A."'));
  assert.ok(csv.includes("P1,P2,P3,P4,P5,P6,P7,P8,P9,P10"));
  assert.ok(csv.includes("18,3,Datos controlados"));
});
