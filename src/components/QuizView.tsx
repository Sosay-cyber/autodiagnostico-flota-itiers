import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Check } from "lucide-react";
import { ANSWER_OPTIONS, QUESTIONS, TOTAL_QUESTIONS } from "../data/assessment";
import type { AnswerValue } from "../types";
import { ItiersLogo } from "./ItiersLogo";

interface QuizViewProps {
  currentIndex: number;
  answers: Array<AnswerValue | null>;
  onSelectAnswer: (questionIndex: number, value: AnswerValue) => void;
  onAdvance: () => void;
  onBack: () => void;
  onFinish: (finalAnswers: AnswerValue[]) => void;
  isSubmitting: boolean;
}

export function QuizView({
  currentIndex,
  answers,
  onSelectAnswer,
  onAdvance,
  onBack,
  onFinish,
  isSubmitting,
}: QuizViewProps) {
  const [selectedValue, setSelectedValue] = useState<AnswerValue | null>(
    answers[currentIndex] ?? null,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedValue(answers[currentIndex] ?? null);
    setIsTransitioning(false);
  }, [currentIndex, answers]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const question = QUESTIONS[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);
  const isLastQuestion = currentIndex === TOTAL_QUESTIONS - 1;

  const handleOptionClick = (value: AnswerValue) => {
    if (isTransitioning || isSubmitting) return;

    setSelectedValue(value);
    setIsTransitioning(true);
    onSelectAnswer(currentIndex, value);

    const updatedAnswers = [...answers];
    updatedAnswers[currentIndex] = value;

    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }

    advanceTimerRef.current = window.setTimeout(() => {
      if (isLastQuestion) {
        const completeAnswers = updatedAnswers.map((item) =>
          item === null ? (0 as AnswerValue) : item,
        );
        onFinish(completeAnswers);
      } else {
        onAdvance();
      }
    }, 300);
  };

  return (
    <div className="min-h-[100svh] flex flex-col bg-white text-[#4D4D4D]">
      <header className="w-full sticky top-0 z-20 bg-white/95 backdrop-blur-sm border-b border-[#4D4D4D]/10">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 h-14 flex items-center justify-between gap-4">
          <ItiersLogo size="sm" />
          <span
            className="text-sm font-semibold text-[#2B2B2B] tabular-nums whitespace-nowrap shrink-0"
            aria-live="polite"
          >
            Pregunta {currentIndex + 1} de {TOTAL_QUESTIONS}
          </span>
        </div>

        <div
          className="w-full h-1.5 bg-[#F8F9FA] overflow-hidden"
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={TOTAL_QUESTIONS}
          aria-label={`Progreso: pregunta ${currentIndex + 1} de ${TOTAL_QUESTIONS}`}
        >
          <div
            className="h-full bg-[#FF4F00] transition-[width] duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-8 sm:py-14 flex flex-col justify-between">
        <div key={question.id} className="animate-step-in">
          <h1 className="text-[clamp(1.5rem,3.6vw,2.25rem)] leading-[1.2] font-bold tracking-[-0.02em] text-[#2B2B2B] text-balance mb-8 sm:mb-10">
            {question.text}
          </h1>

          <div
            className="flex flex-col gap-3.5"
            role="radiogroup"
            aria-label={question.text}
          >
            {ANSWER_OPTIONS.map((option) => {
              const isSelected = selectedValue === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={isSubmitting}
                  onClick={() => handleOptionClick(option.value)}
                  className={`w-full min-h-[64px] px-5 sm:px-6 py-4 rounded-2xl border text-left flex items-center justify-between gap-4 transition-all duration-150 cursor-pointer active:scale-[0.99] ${
                    isSelected
                      ? "bg-[#FF4F00]/8 border-[#FF4F00] text-[#2B2B2B]"
                      : "bg-[#F8F9FA] border-[#4D4D4D]/12 text-[#2B2B2B] hover:border-[#FF4F00]/50 hover:bg-white"
                  }`}
                >
                  <span className="text-base sm:text-lg font-semibold leading-snug">
                    {option.label}
                  </span>

                  <span
                    className={`w-6 h-6 rounded-full shrink-0 inline-flex items-center justify-center border transition-colors ${
                      isSelected
                        ? "bg-[#FF4F00] border-[#FF4F00] text-white"
                        : "bg-white border-[#4D4D4D]/25 text-transparent"
                    }`}
                    aria-hidden="true"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-8 mt-6 flex items-center justify-between border-t border-[#4D4D4D]/10">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting || isTransitioning}
            className="min-h-[44px] px-3 -ml-3 rounded-lg inline-flex items-center gap-1.5 text-sm font-medium text-[#4D4D4D]/80 hover:text-[#2B2B2B] hover:bg-[#F8F9FA] transition-colors cursor-pointer disabled:opacity-50"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver</span>
          </button>

          {isSubmitting && (
            <span className="text-sm text-[#4D4D4D]/70">
              Calculando resultado...
            </span>
          )}
        </div>
      </main>
    </div>
  );
}
