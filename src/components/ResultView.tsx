import { useState, type FormEvent } from "react";
import { CheckCircle2, Lock, Mail } from "lucide-react";
import { MAX_SCORE } from "../data/assessment";
import type { ContactSubmission, DiagnosticRecord } from "../types";
import { getMaturityLevel, validateContactForm } from "../utils/scoring";
import { ItiersLogo } from "./ItiersLogo";

interface ResultViewProps {
  record: DiagnosticRecord;
  onSubmitContact: (contact: ContactSubmission) => Promise<void>;
  onRestart: () => void;
  onOpenPresenter: () => void;
}

export function ResultView({
  record,
  onSubmitContact,
  onRestart,
  onOpenPresenter,
}: ResultViewProps) {
  const levelDef = getMaturityLevel(record.score);

  const [company, setCompany] = useState(record.company ?? "");
  const [email, setEmail] = useState(record.email ?? "");
  const [fleetUnitsRaw, setFleetUnitsRaw] = useState(
    record.fleetUnits !== null && record.fleetUnits !== undefined
      ? String(record.fleetUnits)
      : "",
  );
  const [errors, setErrors] = useState<{
    company?: string;
    email?: string;
    fleetUnits?: string;
  }>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validation = validateContactForm({
      company,
      email,
      fleetUnitsRaw,
    });

    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setIsSending(true);
    try {
      const trimmedUnits = fleetUnitsRaw.trim();
      await onSubmitContact({
        company: company.trim(),
        email: email.trim(),
        fleetUnits: trimmedUnits === "" ? null : Number(trimmedUnits),
      });
    } catch {
      setSubmitError(
        "No pudimos enviar tus datos en este momento. Intentá nuevamente.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-[100svh] flex flex-col bg-white text-[#4D4D4D]">
      <header className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between border-b border-[#4D4D4D]/10">
        <ItiersLogo size="sm" />
        <button
          type="button"
          onClick={onRestart}
          className="text-sm font-medium text-[#4D4D4D]/70 hover:text-[#2B2B2B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Nuevo diagnóstico
        </button>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <section className="animate-step-in">
          <p className="text-sm sm:text-base font-semibold text-[#FF4F00] tabular-nums mb-2">
            Tu puntaje: {record.score} / {MAX_SCORE}
          </p>

          <h1 className="text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.15] font-bold tracking-[-0.025em] text-[#2B2B2B] text-balance mb-8">
            Tu empresa se encuentra en el Nivel {levelDef.level}:{" "}
            {levelDef.name}
          </h1>

          <div className="rounded-2xl bg-[#F8F9FA] border border-[#4D4D4D]/12 p-6 sm:p-8 mb-8">
            <h2 className="text-lg font-bold text-[#2B2B2B] mb-5">
              Próximos pasos
            </h2>
            <ol className="space-y-4">
              {levelDef.nextSteps.map((step, idx) => (
                <li key={step} className="flex items-start gap-3.5">
                  <span className="w-7 h-7 rounded-lg bg-[#FF4F00] text-white text-sm font-bold tabular-nums inline-flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="text-base sm:text-lg leading-snug text-[#2B2B2B] font-medium">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <section
            className="rounded-2xl bg-white border border-[#4D4D4D]/15 p-6 sm:p-8"
            aria-labelledby="email-card-title"
          >
            {record.contactSubmitted ? (
              <div
                className="flex flex-col items-start gap-3 py-2 animate-fade-in"
                role="status"
                aria-live="polite"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FF4F00]/10 text-[#FF4F00] inline-flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </div>
                <h2
                  id="email-card-title"
                  className="text-xl font-bold text-[#2B2B2B]"
                >
                  ¡Listo! Enviamos el diagnóstico completo a tu correo.
                </h2>
                <p className="text-sm sm:text-base text-[#4D4D4D]/80">
                  Lo vas a recibir en{" "}
                  <span className="font-semibold text-[#2B2B2B]">
                    {record.email}
                  </span>{" "}
                  para compartirlo con tu equipo de{" "}
                  <span className="font-semibold text-[#2B2B2B]">
                    {record.company}
                  </span>
                  .
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3 mb-6">
                  <Mail
                    className="w-5 h-5 text-[#FF4F00] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <h2
                    id="email-card-title"
                    className="text-lg sm:text-xl font-bold leading-snug text-[#2B2B2B] text-balance"
                  >
                    ¿Querés recibir el diagnóstico completo por mail para
                    compartirlo con tu equipo?
                  </h2>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div>
                    <label
                      htmlFor="field-company"
                      className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                    >
                      Empresa *
                    </label>
                    <input
                      id="field-company"
                      type="text"
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        if (errors.company) {
                          setErrors((prev) => ({ ...prev, company: undefined }));
                        }
                      }}
                      placeholder="Nombre de tu empresa"
                      autoComplete="organization"
                      aria-invalid={Boolean(errors.company)}
                      aria-describedby={
                        errors.company ? "error-company" : undefined
                      }
                      className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base transition-colors focus:bg-white ${
                        errors.company
                          ? "border-[#C62828]"
                          : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                      }`}
                    />
                    {errors.company && (
                      <p
                        id="error-company"
                        className="mt-1.5 text-sm text-[#C62828]"
                      >
                        {errors.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-email"
                      className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                    >
                      Email *
                    </label>
                    <input
                      id="field-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="nombre@empresa.com"
                      autoComplete="email"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "error-email" : undefined}
                      className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base transition-colors focus:bg-white ${
                        errors.email
                          ? "border-[#C62828]"
                          : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="error-email"
                        className="mt-1.5 text-sm text-[#C62828]"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="field-units"
                      className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
                    >
                      Cantidad de unidades de la flota{" "}
                      <span className="font-normal text-[#4D4D4D]/65">
                        (opcional)
                      </span>
                    </label>
                    <input
                      id="field-units"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      value={fleetUnitsRaw}
                      onChange={(e) => {
                        setFleetUnitsRaw(e.target.value);
                        if (errors.fleetUnits) {
                          setErrors((prev) => ({
                            ...prev,
                            fleetUnits: undefined,
                          }));
                        }
                      }}
                      placeholder="Ej. 45"
                      aria-invalid={Boolean(errors.fleetUnits)}
                      aria-describedby={
                        errors.fleetUnits ? "error-units" : undefined
                      }
                      className={`w-full min-h-[48px] px-4 rounded-xl border bg-[#F8F9FA] text-[#2B2B2B] placeholder:text-[#4D4D4D]/45 text-base tabular-nums transition-colors focus:bg-white ${
                        errors.fleetUnits
                          ? "border-[#C62828]"
                          : "border-[#4D4D4D]/20 focus:border-[#FF4F00]"
                      }`}
                    />
                    {errors.fleetUnits && (
                      <p
                        id="error-units"
                        className="mt-1.5 text-sm text-[#C62828]"
                      >
                        {errors.fleetUnits}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p
                      className="text-sm text-[#C62828] font-medium"
                      role="alert"
                    >
                      {submitError}
                    </p>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSending}
                      className="w-full min-h-[52px] px-6 py-3 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] active:scale-[0.99] text-white text-base font-semibold transition-all duration-150 cursor-pointer disabled:opacity-60"
                    >
                      {isSending
                        ? "Enviando..."
                        : "Enviar diagnóstico a mi mail"}
                    </button>
                    <p className="mt-3 text-xs text-[#4D4D4D]/70 text-center leading-relaxed">
                      Al enviar tus datos aceptás que Itiers te contacte por
                      este diagnóstico.
                    </p>
                  </div>
                </form>
              </>
            )}
          </section>

          <p className="mt-6 text-center text-sm sm:text-base text-[#4D4D4D] leading-relaxed">
            Si querés, revisamos juntos tu resultado en una reunión de 20
            minutos.{" "}
            <a
              href={`https://wa.me/5492617639255?text=${encodeURIComponent(
                `Hola Sonia, completé el Autodiagnóstico de Madurez de Datos de Flota${record.company ? ` de ${record.company}` : ""} (Nivel ${levelDef.level}: ${levelDef.name}, ${record.score}/30). ¿Podemos coordinar una reunión de 20 minutos para revisar el resultado?`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#FF4F00] hover:underline whitespace-nowrap"
            >
              Coordinar por WhatsApp
            </a>
          </p>
        </section>
      </main>

      <footer className="w-full max-w-4xl mx-auto px-5 sm:px-8 py-5 border-t border-[#4D4D4D]/10 flex items-center justify-end">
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
