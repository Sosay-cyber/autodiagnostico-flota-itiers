import type {
  AnswerOption,
  MaturityLevelDefinition,
  QuestionItem,
} from "../types";

export const ANSWER_OPTIONS: readonly AnswerOption[] = [
  { value: 0, label: "No" },
  { value: 1, label: "En parte" },
  { value: 2, label: "Sí, pero a mano" },
  { value: 3, label: "Sí, y automático" },
] as const;

export const QUESTIONS: readonly QuestionItem[] = [
  {
    id: 1,
    text: "¿Sabés qué sistemas generan datos de tu flota y quién es responsable de cada uno?",
  },
  {
    id: 2,
    text: "¿Tenés un registro único de tu flota que todos usan como referencia?",
  },
  {
    id: 3,
    text: "Si dos sistemas te dan kilómetros distintos, ¿sabés explicar por qué?",
  },
  {
    id: 4,
    text: "¿Sabés cada semana qué unidades no están reportando?",
  },
  {
    id: 5,
    text: "¿Controlás que tus datos estén completos, y no solo que lleguen?",
  },
  {
    id: 6,
    text: "¿Conocés el costo de combustible por kilómetro de cada contrato?",
  },
  {
    id: 7,
    text: "¿Tenés los kilómetros reales de cada unidad para programar el mantenimiento preventivo?",
  },
  {
    id: 8,
    text: "¿Las decisiones sobre choferes salen de datos revisados y con el mes cerrado?",
  },
  {
    id: 9,
    text: "Cuando un número no cierra, ¿tenés forma de encontrar la causa antes de culpar a alguien?",
  },
  {
    id: 10,
    text: "Si mañana se va quien arma tus reportes, ¿siguen saliendo?",
  },
] as const;

export const MATURITY_LEVELS: readonly MaturityLevelDefinition[] = [
  {
    level: 1,
    name: "Datos dispersos",
    shortLabel: "Nivel 1",
    minScore: 0,
    maxScore: 8,
    nextSteps: [
      "Listar los sistemas con su responsable.",
      "Armar un registro único de flota.",
      "Cruzarlo con el rastreo.",
    ],
    barColor: "#8A8A8A",
  },
  {
    level: 2,
    name: "Datos a mano",
    shortLabel: "Nivel 2",
    minScore: 9,
    maxScore: 16,
    nextSteps: [
      "Juntar los datos en una sola plataforma.",
      "Poner un encargado que controle cada semana.",
      "Automatizar el reporte que más tiempo lleva.",
    ],
    barColor: "#666666",
  },
  {
    level: 3,
    name: "Datos controlados",
    shortLabel: "Nivel 3",
    minScore: 17,
    maxScore: 24,
    nextSteps: [
      "Controlar que los datos estén completos.",
      "Definir cuándo un número está cerrado.",
      "Medir el costo por kilómetro de cada contrato.",
    ],
    barColor: "#4D4D4D",
  },
  {
    level: 4,
    name: "Eficiencia de flota",
    shortLabel: "Nivel 4",
    minScore: 25,
    maxScore: 30,
    nextSteps: [
      "Seguir combustible, mantenimiento y conducta por unidad.",
      "Sumar IA sobre datos ya ordenados.",
      "Medir a los proveedores con evidencia.",
    ],
    barColor: "#FF4F00",
  },
] as const;

export const TOTAL_QUESTIONS = QUESTIONS.length;
export const MAX_SCORE = TOTAL_QUESTIONS * 3;
