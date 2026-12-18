import { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { ItiersLogo } from "./ItiersLogo";

interface QrModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetUrl: string;
}

export function QrModal({ isOpen, onClose, targetUrl }: QrModalProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setCopied(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#2B2B2B]/65 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="qr-modal-title"
        className="w-full max-w-2xl rounded-3xl bg-white p-7 sm:p-10 border border-[#4D4D4D]/15 shadow-2xl flex flex-col items-center text-center relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar código QR"
          className="absolute top-5 right-5 min-h-[44px] min-w-[44px] rounded-xl inline-flex items-center justify-center text-[#4D4D4D]/70 hover:text-[#2B2B2B] hover:bg-[#F8F9FA] transition-colors cursor-pointer"
        >
          <X className="w-6 h-6" aria-hidden="true" />
        </button>

        <ItiersLogo size="sm" />

        <h2
          id="qr-modal-title"
          className="mt-5 text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#2B2B2B] text-balance"
        >
          Escaneá para iniciar el diagnóstico
        </h2>

        <p className="mt-2 text-base text-[#4D4D4D]/80 max-w-md">
          10 preguntas rápidas desde tu celular, sin registro.
        </p>

        <div className="mt-7 p-6 rounded-2xl bg-white border-2 border-[#4D4D4D]/12 inline-flex items-center justify-center">
          <QRCodeSVG
            value={targetUrl}
            size={280}
            level="M"
            fgColor="#2B2B2B"
            bgColor="#FFFFFF"
            includeMargin={false}
          />
        </div>

        <div className="mt-6 w-full max-w-lg flex flex-col sm:flex-row items-center justify-center gap-2.5">
          <p className="text-xs sm:text-sm text-[#4D4D4D]/75 break-all bg-[#F8F9FA] px-4 py-2.5 rounded-xl border border-[#4D4D4D]/10 flex-1 w-full">
            {targetUrl}
          </p>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[44px] px-4 rounded-xl border border-[#4D4D4D]/20 text-sm font-semibold text-[#2B2B2B] hover:bg-[#F8F9FA] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#FF4F00]" aria-hidden="true" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copiar enlace</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
