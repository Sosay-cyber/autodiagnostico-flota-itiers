import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import {
  Download,
  ExternalLink,
  LogOut,
  QrCode,
  RefreshCw,
  Trash2,
  Database,
} from "lucide-react";
import { GOOGLE_SHEET_URL } from "../config";
import { MAX_SCORE } from "../data/assessment";
import {
  addDemoRecordsLocal,
  clearDemoRecordsLocal,
  fetchAllRecords,
  isRemoteMode,
} from "../services/diagnosticsService";
import type { DiagnosticRecord, LevelDistributionItem } from "../types";
import { downloadCsvFile } from "../utils/csv";
import { computeQuestionAverages, computeRoomSummary } from "../utils/scoring";
import { ItiersLogo } from "./ItiersLogo";
import { QrModal } from "./QrModal";

type PresenterTab = "levels" | "questions";

interface PresenterViewProps {
  onExit: () => void;
}

interface ChartDatum extends LevelDistributionItem {
  displayValue: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: ChartDatum }>;
}

function PresenterChartTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-xl bg-white border border-[#4D4D4D]/15 px-4 py-3 shadow-lg text-sm">
      <p className="font-bold text-[#2B2B2B]">{item.label}</p>
      <p className="text-[#4D4D4D] mt-1 tabular-nums">
        {item.count} {item.count === 1 ? "empresa" : "empresas"} ·{" "}
        {item.percentage}%
      </p>
      <p className="text-xs text-[#4D4D4D]/65 mt-0.5 tabular-nums">
        Rango: {item.range}
      </p>
    </div>
  );
}

export function PresenterView({ onExit }: PresenterViewProps) {
  const remoteMode = isRemoteMode();
  const [records, setRecords] = useState<DiagnosticRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [noticeMessage, setNoticeMessage] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<PresenterTab>("levels");

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const clean = new URL(window.location.href);
    clean.searchParams.delete("autostart");
    return clean.toString();
  }, []);

  const loadData = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setErrorMessage(null);
    try {
      const data = await fetchAllRecords();
      setRecords(data);
    } catch {
      setErrorMessage(
        "No se pudieron cargar los resultados de la sala. Verificá la conexión.",
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadData(false);
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return;
    const interval = window.setInterval(() => {
      void loadData(true);
    }, 10_000);
    return () => window.clearInterval(interval);
  }, [autoRefresh, loadData]);

  const summary = useMemo(() => computeRoomSummary(records), [records]);
  const questionAverages = useMemo(
    () => computeQuestionAverages(records),
    [records],
  );
  const lowestQuestions = useMemo(
    () =>
      questionAverages
        .filter((q) => q.isLowest)
        .sort((a, b) => a.average - b.average || a.id - b.id),
    [questionAverages],
  );

  const chartData: ChartDatum[] = useMemo(
    () =>
      summary.distribution.map((item) => ({
        ...item,
        displayValue: `${item.count} (${item.percentage}%)`,
      })),
    [summary.distribution],
  );

  const maxCount = useMemo(() => {
    const highest = Math.max(...summary.distribution.map((d) => d.count), 0);
    return Math.max(highest + Math.ceil(highest * 0.25), 4);
  }, [summary.distribution]);

  const showTransientNotice = (text: string) => {
    setNoticeMessage(text);
    window.setTimeout(() => {
      setNoticeMessage((current) => (current === text ? null : current));
    }, 3500);
  };

  const handleLoadDemo = () => {
    const updated = addDemoRecordsLocal();
    setRecords(updated);
    showTransientNotice("Se cargaron 15 respuestas de demostración.");
  };

  const handleClearDemo = () => {
    const updated = clearDemoRecordsLocal();
    setRecords(updated);
    showTransientNotice("Se eliminaron los datos de demostración.");
  };

  const handleExportCsv = () => {
    if (records.length === 0) {
      showTransientNotice("Todavía no hay respuestas para exportar.");
      return;
    }
    downloadCsvFile(records);
  };

  const handleOpenSheet = () => {
    if (!GOOGLE_SHEET_URL.trim()) {
      showTransientNotice(
        "Configurá GOOGLE_SHEET_URL en src/config.ts para abrir la planilla en vivo.",
      );
      return;
    }
    const link = document.createElement("a");
    link.href = GOOGLE_SHEET_URL.trim();
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-[100svh] flex flex-col bg-white text-[#4D4D4D]">
      <header className="w-full border-b border-[#4D4D4D]/12 bg-white">
        <div className="max-w-[1440px] mx-auto px-5 lg:px-8 py-3 flex flex-wrap xl:flex-nowrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 shrink-0">
            <ItiersLogo size="sm" />
          </div>

          <div className="flex flex-wrap xl:flex-nowrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsQrOpen(true)}
              className="min-h-[38px] px-3 rounded-lg bg-[#FF4F00] hover:bg-[#E04600] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Mostrar QR de ingreso</span>
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={autoRefresh}
              onClick={() => setAutoRefresh((prev) => !prev)}
              className={`min-h-[38px] px-2.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                autoRefresh
                  ? "border-[#FF4F00] bg-[#FF4F00]/8 text-[#2B2B2B]"
                  : "border-[#4D4D4D]/20 bg-white text-[#4D4D4D] hover:bg-[#F8F9FA]"
              }`}
            >
              <span
                className={`w-6 h-3.5 rounded-full p-0.5 transition-colors flex items-center ${
                  autoRefresh ? "bg-[#FF4F00]" : "bg-[#4D4D4D]/25"
                }`}
                aria-hidden="true"
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full bg-white transition-transform ${
                    autoRefresh ? "translate-x-2.5" : "translate-x-0"
                  }`}
                />
              </span>
              <span>Auto-actualizar (10s)</span>
            </button>

            <button
              type="button"
              onClick={() => void loadData(true)}
              disabled={isRefreshing}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#4D4D4D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleOpenSheet}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#4D4D4D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Abrir Google Sheet</span>
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#4D4D4D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Exportar CSV</span>
            </button>

            {!remoteMode && (
              <>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-[#F8F9FA] hover:bg-[#EFEFEF] text-xs font-medium text-[#2B2B2B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Database className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cargar datos demo</span>
                </button>

                {summary.demoCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearDemo}
                    className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#4D4D4D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Limpiar demo</span>
                  </button>
                )}
              </>
            )}

            <button
              type="button"
              onClick={onExit}
              className="min-h-[38px] px-2.5 rounded-lg border border-[#4D4D4D]/20 bg-white hover:bg-[#F8F9FA] text-xs font-medium text-[#4D4D4D] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-5 lg:px-8 py-6 lg:py-7 flex flex-col gap-6 relative">
        {noticeMessage && (
          <div
            role="status"
            className="fixed bottom-5 right-5 z-40 rounded-xl bg-[#2B2B2B] text-white px-4 py-2.5 text-sm font-medium shadow-lg animate-fade-in"
          >
            {noticeMessage}
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="rounded-xl bg-[#C62828]/8 border border-[#C62828]/25 px-4 py-2.5 text-sm font-medium text-[#C62828]"
          >
            {errorMessage}
          </div>
        )}

        <section
          className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10 pb-6 border-b border-[#4D4D4D]/12"
          aria-label="Resumen de la sala"
        >
          <div className="flex flex-col">
            <span className="text-sm sm:text-base font-medium text-[#4D4D4D]/75">
              Empresas participantes
            </span>
            <span
              data-testid="presenter-total"
              className="mt-1 text-[clamp(3rem,5.5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em] text-[#2B2B2B] tabular-nums"
            >
              {isLoading ? "—" : summary.totalParticipants}
            </span>
            <span className="mt-2 text-xs sm:text-sm text-[#4D4D4D]/65">
              {remoteMode ? "Conectado a Google Sheet" : "Modo local (sin planilla configurada)"}
              {summary.demoCount > 0 ? ` · Incluye ${summary.demoCount} demo` : ""}
            </span>
          </div>

          <div className="flex flex-col md:border-l md:border-[#4D4D4D]/12 md:pl-10">
            <span className="text-sm sm:text-base font-medium text-[#4D4D4D]/75">
              Puntaje promedio de la sala
            </span>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span
                data-testid="presenter-average"
                className="text-[clamp(3rem,5.5vw,4.5rem)] leading-none font-extrabold tracking-[-0.03em] text-[#FF4F00] tabular-nums"
              >
                {isLoading ? "—" : summary.averageScore.toFixed(1)}
              </span>
              <span className="text-2xl sm:text-3xl font-semibold text-[#4D4D4D]/55 tabular-nums">
                / {MAX_SCORE}
              </span>
            </div>
            <span className="mt-2 text-xs sm:text-sm text-[#4D4D4D]/65">
              Promedio general sobre 10 preguntas de control de datos
            </span>
          </div>
        </section>

        <section
          className="flex-1 flex flex-col"
          aria-labelledby="chart-section-title"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <h1
                id="chart-section-title"
                className="text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#2B2B2B]"
              >
                {activeTab === "levels"
                  ? "Distribución por nivel de madurez"
                  : "Promedio por pregunta (0 a 3)"}
              </h1>
              {!isLoading && lowestQuestions.length > 0 && (
                <span className="text-xs sm:text-sm text-[#4D4D4D]/75 tabular-nums">
                  2 más bajas:{" "}
                  <strong className="text-[#FF4F00] font-semibold">
                    {lowestQuestions
                      .map((q) => `${q.shortLabel} (${q.average.toFixed(1)})`)
                      .join(" · ")}
                  </strong>
                </span>
              )}
            </div>

            <div
              className="inline-flex items-center gap-1 p-1 bg-[#F8F9FA] border border-[#4D4D4D]/12 rounded-xl"
              role="tablist"
              aria-label="Vista de resultados"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "levels"}
                onClick={() => setActiveTab("levels")}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "levels"
                    ? "bg-white text-[#2B2B2B] shadow-sm"
                    : "text-[#4D4D4D]/75 hover:text-[#2B2B2B]"
                }`}
              >
                Distribución por nivel
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "questions"}
                onClick={() => setActiveTab("questions")}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "questions"
                    ? "bg-white text-[#2B2B2B] shadow-sm"
                    : "text-[#4D4D4D]/75 hover:text-[#2B2B2B]"
                }`}
              >
                Promedio por pregunta
              </button>
            </div>
          </div>

          {!isLoading && summary.totalParticipants === 0 ? (
            <div className="flex-1 min-h-[340px] rounded-2xl bg-[#F8F9FA] border border-[#4D4D4D]/10 flex flex-col items-center justify-center p-10 text-center">
              <p className="text-xl font-bold text-[#2B2B2B]">
                Esperando respuestas de la sala
              </p>
              <p className="mt-2 text-base text-[#4D4D4D]/75 max-w-md">
                Proyectá el QR para que las empresas respondan desde su celular,
                o cargá datos de demostración para probar el gráfico.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsQrOpen(true)}
                  className="min-h-[48px] px-6 rounded-xl bg-[#FF4F00] hover:bg-[#E04600] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                  <span>Mostrar QR de ingreso</span>
                </button>
                {!remoteMode && (
                  <button
                    type="button"
                    onClick={handleLoadDemo}
                    className="min-h-[48px] px-6 rounded-xl border border-[#4D4D4D]/20 bg-white hover:bg-[#EFEFEF] text-[#2B2B2B] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Database className="w-4 h-4" aria-hidden="true" />
                    <span>Cargar datos demo</span>
                  </button>
                )}
              </div>
            </div>
          ) : activeTab === "levels" ? (
            <>
              <div className="w-full h-[320px] sm:h-[360px] lg:h-[390px] rounded-2xl bg-[#F8F9FA] border border-[#4D4D4D]/10 p-4 sm:p-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 8, right: 110, left: 12, bottom: 8 }}
                    barCategoryGap="24%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#4D4D4D"
                      strokeOpacity={0.12}
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      domain={[0, maxCount]}
                      tick={{ fill: "#4D4D4D", fontSize: 14, fontWeight: 600 }}
                      axisLine={{ stroke: "#4D4D4D", strokeOpacity: 0.2 }}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="label"
                      width={220}
                      tick={{ fill: "#2B2B2B", fontSize: 15, fontWeight: 700 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      content={<PresenterChartTooltip />}
                      cursor={{ fill: "#4D4D4D", fillOpacity: 0.05 }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 10, 10, 0]}
                      isAnimationActive={true}
                      animationDuration={350}
                    >
                      {chartData.map((entry) => (
                        <Cell key={entry.level} fill={entry.barColor} />
                      ))}
                      <LabelList
                        dataKey="displayValue"
                        position="right"
                        offset={14}
                        style={{
                          fill: "#2B2B2B",
                          fontSize: 17,
                          fontWeight: 700,
                        }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
                {summary.distribution.map((item) => (
                  <div
                    key={item.level}
                    className="flex items-center justify-between gap-3 py-3 px-4 rounded-xl border border-[#4D4D4D]/12 bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-3 h-3 rounded-sm shrink-0"
                        style={{ backgroundColor: item.barColor }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2B2B2B] truncate">
                          Nivel {item.level}
                        </p>
                        <p className="text-xs text-[#4D4D4D]/70 truncate">
                          {item.name}
                        </p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums shrink-0">
                      <p className="text-lg font-extrabold text-[#2B2B2B] leading-tight">
                        {item.count}
                      </p>
                      <p className="text-xs font-semibold text-[#4D4D4D]/70">
                        {item.percentage}%
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div
              className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 animate-fade-in"
              data-testid="presenter-question-averages"
            >
              {questionAverages.map((item) => {
                const widthPercent = Math.max(
                  0,
                  Math.min(100, (item.average / 3) * 100),
                );
                return (
                  <div
                    key={item.id}
                    data-lowest={item.isLowest ? "true" : "false"}
                    className={`rounded-xl p-4 border transition-colors ${
                      item.isLowest
                        ? "bg-[#FFF4EE] border-[#FF4F00]/45"
                        : "bg-[#F8F9FA] border-[#4D4D4D]/10"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-2.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 text-xs font-semibold mb-0.5">
                          <span
                            className={`tabular-nums ${
                              item.isLowest
                                ? "text-[#CC3F00]"
                                : "text-[#4D4D4D]/70"
                            }`}
                          >
                            {item.shortLabel}
                          </span>
                          {item.isLowest && (
                            <>
                              <span
                                className="text-[#CC3F00]/50"
                                aria-hidden="true"
                              >
                                ·
                              </span>
                              <span className="text-[#CC3F00]">Más baja</span>
                            </>
                          )}
                        </div>
                        <p className="text-sm font-semibold leading-snug text-[#2B2B2B]">
                          {item.text}
                        </p>
                      </div>

                      <div className="text-right tabular-nums shrink-0">
                        <span
                          className={`text-2xl font-extrabold leading-none ${
                            item.isLowest ? "text-[#FF4F00]" : "text-[#2B2B2B]"
                          }`}
                        >
                          {item.average.toFixed(1)}
                        </span>
                        <span className="text-xs font-semibold text-[#4D4D4D]/55 ml-0.5">
                          / 3
                        </span>
                      </div>
                    </div>

                    <div
                      className={`w-full h-2.5 rounded-full overflow-hidden ${
                        item.isLowest ? "bg-[#FF4F00]/15" : "bg-[#4D4D4D]/12"
                      }`}
                      role="progressbar"
                      aria-valuenow={item.average}
                      aria-valuemin={0}
                      aria-valuemax={3}
                      aria-label={`Promedio ${item.shortLabel}: ${item.average.toFixed(1)} de 3`}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          item.isLowest ? "bg-[#FF4F00]" : "bg-[#4D4D4D]"
                        }`}
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <QrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        targetUrl={shareUrl}
      />
    </div>
  );
}
