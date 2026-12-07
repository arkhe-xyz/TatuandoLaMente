"use client";

import { useState } from "react";
import type { BrushType } from "@/components/canvas/MandalaCanvas";

interface MandalaControlsProps {
  symmetrySides: number;
  brushType: BrushType;
  brushSize: number;
  showGuides: boolean;
  mobileDrawMode: boolean;
  canUndo: boolean;
  hideMobileFab?: boolean;
  onCycleSymmetry: () => void;
  onBrushTypeChange: (brush: BrushType) => void;
  onBrushSizeChange: (size: number) => void;
  onToggleGuides: () => void;
  onMobileDrawModeChange: (active: boolean) => void;
  onUndo: () => void;
  onClear: () => void;
}

const BRUSH_OPTIONS: Array<{ id: BrushType; label: string }> = [
  { id: "pluma", label: "Pluma" },
  { id: "lapiz", label: "Lápiz" },
  { id: "graffiti", label: "Graffiti" },
];

function buildMandalaPetals(sides: number): string[] {
  const cx = 16;
  const cy = 16;
  const outerR = 12.2;
  const ctrlR = 6.8;
  const spread = (Math.PI / sides) * 0.72;
  const paths: string[] = [];

  for (let i = 0; i < sides; i += 1) {
    const theta = (i * Math.PI * 2) / sides - Math.PI / 2;
    const xTip = (cx + Math.cos(theta) * outerR).toFixed(2);
    const yTip = (cy + Math.sin(theta) * outerR).toFixed(2);
    const c1x = (cx + Math.cos(theta - spread) * ctrlR).toFixed(2);
    const c1y = (cy + Math.sin(theta - spread) * ctrlR).toFixed(2);
    const c2x = (cx + Math.cos(theta + spread) * ctrlR).toFixed(2);
    const c2y = (cy + Math.sin(theta + spread) * ctrlR).toFixed(2);

    paths.push(
      `M ${cx} ${cy} Q ${c1x} ${c1y} ${xTip} ${yTip} Q ${c2x} ${c2y} ${cx} ${cy}`
    );
  }

  return paths;
}

function buildGuideSpokes(sides: number): Array<{ x2: string; y2: string }> {
  const cx = 12;
  const cy = 12;
  const r = 9.5;
  const spokes: Array<{ x2: string; y2: string }> = [];

  for (let i = 0; i < sides; i += 1) {
    const theta = -Math.PI / 2 + (i * Math.PI * 2) / sides;
    spokes.push({
      x2: (cx + Math.cos(theta) * r).toFixed(2),
      y2: (cy + Math.sin(theta) * r).toFixed(2),
    });
  }

  return spokes;
}

export function MandalaControls({
  symmetrySides,
  brushType,
  brushSize,
  showGuides,
  mobileDrawMode,
  canUndo,
  hideMobileFab = false,
  onCycleSymmetry,
  onBrushTypeChange,
  onBrushSizeChange,
  onToggleGuides,
  onMobileDrawModeChange,
  onUndo,
  onClear,
}: MandalaControlsProps) {
  const [clearPulseCount, setClearPulseCount] = useState(0);
  const [fabOpen, setFabOpen] = useState(false);

  const petals = buildMandalaPetals(symmetrySides);
  const guideSpokes = buildGuideSpokes(symmetrySides);
  const dotSizePx = Math.max(3, Math.round(brushSize));

  const handleClearClick = () => {
    setClearPulseCount((prev) => prev + 1);
    onClear();
  };

  const renderSymmetryButton = () => (
    <button
      type="button"
      onClick={onCycleSymmetry}
      aria-label={`Simetría de mandala: ${symmetrySides} lados. Toca para cambiar.`}
      title={`Simetría: ${symmetrySides} lados (toca para cambiar)`}
      className="mandala-icon-btn"
    >
      <svg
        key={symmetrySides}
        width="24"
        height="24"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className="mandala-icon-morph"
      >
        <circle
          cx="16"
          cy="16"
          r="13.5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeOpacity="0.45"
        />
        {petals.map((d, idx) => (
          <path
            key={idx}
            d={d}
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
        <circle cx="16" cy="16" r="1.6" fill="currentColor" />
      </svg>
      <span className="text-xs font-medium tabular-nums">{symmetrySides}</span>
    </button>
  );

  const renderClearButton = () => (
    <button
      type="button"
      onClick={handleClearClick}
      aria-label="Borrar trazo del mandala"
      title="Borrar trazo"
      className="mandala-icon-btn"
    >
      <svg
        key={clearPulseCount}
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={clearPulseCount > 0 ? "mandala-piseta-tilt" : undefined}
      >
        <rect
          x="6.5"
          y="9.5"
          width="11"
          height="12.5"
          rx="2.2"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M9.5 9.5V7.7a1.7 1.7 0 0 1 1.7-1.7h1.6a1.7 1.7 0 0 1 1.7 1.7v1.8"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M12 6V4.4A2.4 2.4 0 0 1 14.4 2H17"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );

  const renderGuidesButton = () => (
    <button
      type="button"
      aria-pressed={showGuides}
      onClick={onToggleGuides}
      aria-label={
        showGuides ? "Ocultar guías del mandala" : "Mostrar guías del mandala"
      }
      title={showGuides ? "Guías activas" : "Ver guías"}
      className={`mandala-icon-btn ${
        showGuides ? "border-[var(--accent-gold)] text-[var(--accent-gold)]" : ""
      }`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="9.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="2 2.4"
          strokeOpacity={showGuides ? "0.9" : "0.55"}
        />
        {guideSpokes.map((s, idx) => (
          <line
            key={idx}
            x1="12"
            y1="12"
            x2={s.x2}
            y2={s.y2}
            stroke="currentColor"
            strokeWidth="1.2"
            strokeDasharray={showGuides ? undefined : "2 2"}
          />
        ))}
      </svg>
    </button>
  );

  const renderBrushSelector = () => (
    <div
      role="group"
      aria-label="Tipo de pincel"
      className="above-mandala flex items-center gap-3 border-b border-[var(--hairline-gold)] pb-1"
    >
      {BRUSH_OPTIONS.map((option) => {
        const active = brushType === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            onClick={() => onBrushTypeChange(option.id)}
            className={`min-h-[36px] cursor-pointer px-1 text-xs font-medium tracking-[0.06em] transition-colors ${
              active
                ? "border-b border-[var(--accent-gold)] text-[var(--accent-gold)]"
                : "text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );

  const renderVerticalSizeSlider = () => (
    <div className="above-mandala flex flex-col items-center gap-2">
      <span
        aria-hidden="true"
        className="inline-flex h-4 w-4 items-center justify-center"
      >
        <span
          className="block rounded-full bg-[var(--ink-light)]"
          style={{ width: `${dotSizePx}px`, height: `${dotSizePx}px` }}
        />
      </span>

      <input
        type="range"
        min={1}
        max={12}
        step={0.5}
        value={brushSize}
        onChange={(e) => onBrushSizeChange(Number(e.target.value))}
        aria-label="Tamaño del trazo"
        aria-orientation="vertical"
        title={`Tamaño del trazo: ${brushSize}`}
        className="mandala-size-slider-vertical"
      />
    </div>
  );

  const renderUndoButton = () => (
    <button
      type="button"
      onClick={onUndo}
      disabled={!canUndo}
      aria-label="Deshacer último trazo"
      title="Deshacer último trazo"
      className={`group flex h-8 w-8 items-center justify-center transition-colors focus-visible:outline-none ${
        canUndo
          ? "cursor-pointer text-[var(--ink-light)] hover:text-[var(--accent)]"
          : "cursor-default text-[var(--ink-light-muted)] opacity-35"
      }`}
    >
      <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9 14L4 9l5-5" />
        <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
      </svg>
    </button>
  );

  return (
    <>
      {/* Escritorio: controles abiertos en la esquina inferior izquierda */}
      <div
        data-no-draw="true"
        className="desktop-controls-only pointer-events-auto max-w-[205px] flex-col items-start gap-2.5 text-left"
      >
        {renderVerticalSizeSlider()}

        <p className="select-none text-xs tracking-[0.14em] text-[var(--ink-light-muted)]">
          Arrastra sobre el fondo para trazar tu mandala
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {renderSymmetryButton()}
          {renderUndoButton()}
          {renderClearButton()}
          {renderGuidesButton()}
        </div>

        {renderBrushSelector()}
      </div>

      {/* Dispositivos táctiles (móvil y tablet): utensilios encapsulados en FAB inferior derecho */}
      {!hideMobileFab ? (
        <div
          data-no-draw="true"
          className="touch-controls-only pointer-events-auto fixed right-5 bottom-5 z-40 flex-col items-end gap-3"
        >
        {fabOpen ? (
          <div
            role="region"
            aria-label="Utensilios del mandala"
            className="flex items-end gap-5 border-t border-b border-[var(--hairline-gold)] bg-[#080908]/95 px-4 py-4 backdrop-blur-md"
          >
            {renderVerticalSizeSlider()}

            <div className="flex flex-col items-end gap-3.5">
              <div className="flex items-center gap-3">
                {renderSymmetryButton()}
                {renderUndoButton()}
                {renderClearButton()}
                {renderGuidesButton()}
              </div>

              {renderBrushSelector()}

              <button
                type="button"
                aria-pressed={mobileDrawMode}
                onClick={() => {
                  onMobileDrawModeChange(!mobileDrawMode);
                  setFabOpen(false);
                }}
                className={`min-h-[42px] px-4 text-xs font-medium tracking-[0.08em] transition-colors ${
                  mobileDrawMode
                    ? "bg-[var(--accent-gold)] font-semibold text-[var(--bg-dark)]"
                    : "border-b border-[var(--accent-gold)] text-[var(--accent-gold)]"
                }`}
              >
                {mobileDrawMode ? "Listo" : "Activar dibujo"}
              </button>
            </div>
          </div>
        ) : null}

        <div className="flex items-center gap-2.5">
          {mobileDrawMode ? (
            <button
              type="button"
              aria-pressed="true"
              onClick={() => onMobileDrawModeChange(false)}
              className="min-h-[48px] bg-[var(--accent-gold)] px-4 text-xs font-semibold tracking-[0.08em] text-[var(--bg-dark)]"
            >
              Listo
            </button>
          ) : null}

          <button
            type="button"
            aria-expanded={fabOpen}
            aria-label={
              fabOpen
                ? "Cerrar utensilios del mandala"
                : "Abrir utensilios del mandala"
            }
            onClick={() => setFabOpen((prev) => !prev)}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-gold)] bg-[var(--bg-dark)] text-[var(--accent-gold)]"
          >
            {fabOpen ? (
              <span
                aria-hidden="true"
                className="block h-6 w-6 bg-current"
                style={{
                  WebkitMaskImage: "url('/assets/icons/fab-tools-closed.png')",
                  maskImage: "url('/assets/icons/fab-tools-closed.png')",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
              />
            ) : (
              <span
                aria-hidden="true"
                className="block h-6 w-6 bg-current"
                style={{
                  WebkitMaskImage: "url('/assets/icons/fab-tools-open.png')",
                  maskImage: "url('/assets/icons/fab-tools-open.png')",
                  WebkitMaskSize: "contain",
                  maskSize: "contain",
                  WebkitMaskRepeat: "no-repeat",
                  maskRepeat: "no-repeat",
                  WebkitMaskPosition: "center",
                  maskPosition: "center",
                }}
              />
            )}
          </button>
        </div>
      </div>
      ) : null}
    </>
  );
}
