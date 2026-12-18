import { ArrowRight, Lock } from "lucide-react";
import { MATURITY_LEVELS } from "../data/assessment";
import { ItiersLogo } from "./ItiersLogo";

interface WelcomeViewProps {
  onStart: () => void;
  onOpenPresenter: () => void;
}

export function WelcomeView({ onStart, onOpenPresenter }: WelcomeViewProps) {
  return (
    <div className="min-h-[100svh] flex flex-col bg-white text-[#4D4D4D]">
      <header className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-5 flex items-center justify-between border-b border-[#4D4D4D]/10">
        <ItiersLogo size="md" />
        <span className="text-xs sm:text-sm text-[#4D4D4D]/70 whitespace-nowrap shrink-0">
          Datos claros. Flota bajo control
        </span>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 sm:px-8 py-10 sm:py-16 lg:py-20 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <section className="lg:col-span-7 flex flex-col items-start animate-step-in">
            <h1 className="text-[clamp(2rem,4vw,3.25rem)] leading-[1.1] font-bold tracking-[-0.025em] text-[#2B2B2B] text-balance max-w-[19ch] mb-5">
              Autodiagnóstico de madurez de datos de flota
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#4D4D4D] max-w-[54ch] mb-8">
              En 10 preguntas rápidas vas a saber exactamente qué tan bien
              controlás los datos de tu flota. También te daremos algunas
              recomendaciones.
            </p>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onStart}
                className="w-full sm:w-auto min-h-[54px] px-8 py-3.5 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] active:scale-[0.99] text-white text-base font-semibold inline-flex items-center justify-center gap-2.5 transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Comenzar diagnóstico</span>
                <ArrowRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-[#4D4D4D]/75">
              <span className="tabular-nums">10 preguntas</span>
            </div>
          </section>

          <aside
            className="lg:col-span-5 rounded-2xl bg-[#F8F9FA] p-6 sm:p-8 border border-[#4D4D4D]/10 animate-fade-in"
            aria-label="Niveles de evaluación"
          >
            <h2 className="text-sm font-semibold text-[#2B2B2B] mb-5">
              Niveles de evaluación
            </h2>
            <ol className="divide-y divide-[#4D4D4D]/10">
              {MATURITY_LEVELS.map((item) => (
                <li
                  key={item.level}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-baseline justify-between gap-4"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span
                      className={`text-sm font-bold tabular-nums shrink-0 ${
                        item.level === 4 ? "text-[#FF4F00]" : "text-[#4D4D4D]/70"
                      }`}
                    >
                      0{item.level}
                    </span>
                    <span className="text-sm sm:text-base font-semibold text-[#2B2B2B] truncate">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm text-[#4D4D4D]/75 tabular-nums whitespace-nowrap shrink-0">
                    {item.minScore}–{item.maxScore} pts
                  </span>
                </li>
              ))}
            </ol>
          </aside>
        </div>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-6 sm:px-8 py-5 border-t border-[#4D4D4D]/10 flex items-center justify-end">
        <button
          type="button"
          onClick={onOpenPresenter}
          aria-label="Acceso a Modo Presentador"
          title="Modo Presentador"
          className="min-h-[40px] min-w-[40px] rounded-lg inline-flex items-center justify-center text-[#4D4D4D]/45 hover:text-[#4D4D4D] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
        >
          <Lock className="w-4 h-4" aria-hidden="true" />
        </button>
      </footer>
    </div>
  );
}
