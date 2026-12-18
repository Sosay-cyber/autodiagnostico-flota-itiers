import { useCallback, useEffect, useState } from "react";
import { PinModal } from "./components/PinModal";
import { PresenterView } from "./components/PresenterView";
import { QuizView } from "./components/QuizView";
import { ResultView } from "./components/ResultView";
import { WelcomeView } from "./components/WelcomeView";
import { TOTAL_QUESTIONS } from "./data/assessment";
import {
  getOrCreateSessionId,
  resetSessionId,
  saveDiagnosticContact,
  saveDiagnosticResult,
} from "./services/diagnosticsService";
import { calculateScore, getMaturityLevel } from "./utils/scoring";
import type {
  AnswerValue,
  AppView,
  ContactSubmission,
  DiagnosticRecord,
} from "./types";

function createEmptyAnswers(): Array<AnswerValue | null> {
  return Array.from({ length: TOTAL_QUESTIONS }, () => null);
}

export default function App() {
  const [view, setView] = useState<AppView>(() => {
    if (typeof window === "undefined") return "welcome";
    const params = new URLSearchParams(window.location.search);
    return params.get("autostart") === "1" ? "quiz" : "welcome";
  });

  const [sessionId, setSessionId] = useState<string>(() =>
    getOrCreateSessionId(),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<AnswerValue | null>>(() =>
    createEmptyAnswers(),
  );
  const [resultRecord, setResultRecord] = useState<DiagnosticRecord | null>(
    null,
  );
  const [isSubmittingResult, setIsSubmittingResult] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  useEffect(() => {
    document.body.dataset.view = view;
  }, [view]);

  const handleStart = useCallback(() => {
    const freshId = resetSessionId();
    setSessionId(freshId);
    setAnswers(createEmptyAnswers());
    setCurrentIndex(0);
    setResultRecord(null);
    setView("quiz");
  }, []);

  const handleSelectAnswer = useCallback(
    (questionIndex: number, value: AnswerValue) => {
      setAnswers((prev) => {
        const next = [...prev];
        next[questionIndex] = value;
        return next;
      });
    },
    [],
  );

  const handleAdvance = useCallback(() => {
    setCurrentIndex((prev) => Math.min(prev + 1, TOTAL_QUESTIONS - 1));
  }, []);

  const handleBack = useCallback(() => {
    if (currentIndex === 0) {
      setView("welcome");
    } else {
      setCurrentIndex((prev) => prev - 1);
    }
  }, [currentIndex]);

  const handleFinish = useCallback(
    async (finalAnswers: AnswerValue[]) => {
      setIsSubmittingResult(true);
      try {
        const saved = await saveDiagnosticResult(sessionId, finalAnswers);
        setResultRecord(saved);
        setView("result");
      } catch {
        // Fallback already saved locally inside saveDiagnosticResult
        const fallbackScore = calculateScore(finalAnswers);
        const levelDef = getMaturityLevel(fallbackScore);
        setResultRecord({
          sessionId,
          timestamp: new Date().toISOString(),
          answers: finalAnswers,
          score: fallbackScore,
          level: levelDef.level,
          levelName: levelDef.name,
          contactSubmitted: false,
          isDemo: false,
        });
        setView("result");
      } finally {
        setIsSubmittingResult(false);
      }
    },
    [sessionId],
  );

  const handleSubmitContact = useCallback(
    async (contact: ContactSubmission) => {
      if (!resultRecord) return;
      const updated = await saveDiagnosticContact(resultRecord, contact);
      setResultRecord(updated);
    },
    [resultRecord],
  );

  const handlePinSuccess = useCallback(() => {
    setIsPinModalOpen(false);
    setView("presenter");
  }, []);

  const handleExitPresenter = useCallback(() => {
    setView("welcome");
  }, []);

  return (
    <>
      {view === "welcome" && (
        <WelcomeView
          onStart={handleStart}
          onOpenPresenter={() => setIsPinModalOpen(true)}
        />
      )}

      {view === "quiz" && (
        <QuizView
          currentIndex={currentIndex}
          answers={answers}
          onSelectAnswer={handleSelectAnswer}
          onAdvance={handleAdvance}
          onBack={handleBack}
          onFinish={(finalAnswers) => {
            void handleFinish(finalAnswers);
          }}
          isSubmitting={isSubmittingResult}
        />
      )}

      {view === "result" && resultRecord && (
        <ResultView
          record={resultRecord}
          onSubmitContact={handleSubmitContact}
          onRestart={handleStart}
          onOpenPresenter={() => setIsPinModalOpen(true)}
        />
      )}

      {view === "presenter" && (
        <PresenterView onExit={handleExitPresenter} />
      )}

      <PinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />
    </>
  );
}
