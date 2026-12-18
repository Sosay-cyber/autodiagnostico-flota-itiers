import { useEffect, useRef, useState, type FormEvent } from "react";
import { Lock, X } from "lucide-react";
import { PRESENTER_PIN } from "../config";

interface PinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PinModal({ isOpen, onClose, onSuccess }: PinModalProps) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPin("");
    setError(null);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pin.trim() === PRESENTER_PIN) {
      setError(null);
      setPin("");
      onSuccess();
    } else {
      setError("PIN incorrecto. Verificá los 4 dígitos e intentá nuevamente.");
      setPin("");
      inputRef.current?.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B2B2B]/50 backdrop-blur-[2px] animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pin-modal-title"
        className="w-full max-w-sm rounded-2xl bg-white p-6 sm:p-7 border border-[#4D4D4D]/15 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#F8F9FA] text-[#4D4D4D] inline-flex items-center justify-center">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="pin-modal-title"
                className="text-lg font-bold text-[#2B2B2B] leading-tight"
              >
                Modo Presentador
              </h2>
              <p className="text-xs text-[#4D4D4D]/70 mt-0.5">
                Acceso exclusivo para proyección
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de acceso"
            className="min-h-[36px] min-w-[36px] rounded-lg inline-flex items-center justify-center text-[#4D4D4D]/60 hover:text-[#2B2B2B] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="presenter-pin-input"
              className="block text-sm font-semibold text-[#2B2B2B] mb-1.5"
            >
              PIN de acceso
            </label>
            <input
              ref={inputRef}
              id="presenter-pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError(null);
              }}
              placeholder="••••"
              aria-invalid={Boolean(error)}
              className="w-full min-h-[50px] px-4 rounded-xl border border-[#4D4D4D]/25 bg-[#F8F9FA] text-[#2B2B2B] text-xl tracking-[0.3em] text-center focus:bg-white focus:border-[#FF4F00]"
            />
            {error && (
              <p className="mt-2 text-sm text-[#C62828]" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#4D4D4D]/20 text-sm font-semibold text-[#4D4D4D] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              Ingresar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
