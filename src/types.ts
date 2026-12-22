export type AnswerValue = 0 | 1 | 2 | 3;

export interface AnswerOption {
  value: AnswerValue;
  label: string;
}

export interface QuestionItem {
  id: number;
  text: string;
}

export type MaturityLevelNumber = 1 | 2 | 3 | 4;

export interface MaturityLevelDefinition {
  level: MaturityLevelNumber;
  name: string;
  shortLabel: string;
  minScore: number;
  maxScore: number;
  nextSteps: readonly [string, string, string];
  barColor: string;
}

export interface DiagnosticRecord {
  sessionId: string;
  timestamp: string;
  answers: AnswerValue[];
  score: number;
  level: MaturityLevelNumber;
  levelName: string;
  company?: string;
  email?: string;
  fleetUnits?: number | null;
  contactSubmitted?: boolean;
  isDemo?: boolean;
}

export interface ContactSubmission {
  company: string;
  email: string;
  fleetUnits: number | null;
}

export interface LevelDistributionItem {
  level: MaturityLevelNumber;
  name: string;
  label: string;
  range: string;
  count: number;
  percentage: number;
  barColor: string;
}

export interface QuestionAverageItem {
  id: number;
  shortLabel: string;
  text: string;
  average: number;
  answeredCount: number;
  isLowest: boolean;
}

export interface RoomSummary {
  totalParticipants: number;
  averageScore: number;
  distribution: LevelDistributionItem[];
  demoCount: number;
}

export type AppView = "welcome" | "quiz" | "result" | "presenter";

export interface ContactValidationResult {
  valid: boolean;
  errors: {
    company?: string;
    email?: string;
    fleetUnits?: string;
  };
}
