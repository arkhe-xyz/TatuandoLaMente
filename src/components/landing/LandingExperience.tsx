"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { PublicSiteConfigLanding } from "@/lib/types/domain";
import {
  MandalaCanvas,
  type BrushType,
  type MandalaCanvasHandle,
} from "@/components/canvas/MandalaCanvas";
import { MandalaControls } from "@/components/canvas/MandalaControls";
import { HeroWishlistForm } from "@/components/landing/HeroWishlistForm";
import { ValoracionDrawer } from "@/components/landing/ValoracionDrawer";
import { WishlistInline } from "@/components/landing/WishlistInline";
import {
  startAnalyticsTracker,
  type AnalyticsTrackerController,
} from "@/lib/analytics/tracker";

interface LandingExperienceProps {
  config: PublicSiteConfigLanding;
  minDate: string;
  maxDate: string;
}

export function LandingExperience({
  config,
  minDate,
  maxDate,
}: LandingExperienceProps) {
  const mandalaRef = useRef<MandalaCanvasHandle | null>(null);
  const trackerRef = useRef<AnalyticsTrackerController | null>(null);
  const heroEmailRef = useRef<HTMLInputElement | null>(null);
  const valoracionTriggerRef = useRef<HTMLButtonElement | null>(null);

  const [symmetrySides, setSymmetrySides] = useState<number>(5);
  const [brushType, setBrushType] = useState<BrushType>("pluma");
  const [brushSize, setBrushSize] = useState<number>(3);
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [mobileDrawMode, setMobileDrawMode] = useState<boolean>(false);
  const [canUndo, setCanUndo] = useState<boolean>(false);
  const [valoracionOpen, setValoracionOpen] = useState<boolean>(false);

  useEffect(() => {
    const tracker = startAnalyticsTracker();
    trackerRef.current = tracker;
    return () => {
      tracker.destroy();
      trackerRef.current = null;
    };
  }, []);

  const handleCycleSymmetry = () => {
    const next = symmetrySides >= 9 ? 5 : symmetrySides + 1;
    setSymmetrySides(next);
    trackerRef.current?.recordSymmetryUsed(next);
  };

  const handleClearMandala = () => {
    mandalaRef.current?.clear();
    trackerRef.current?.recordMandalaCleared();
  };

  const handleUndoMandala = () => {
    mandalaRef.current?.undo();
  };

  const handleScrollToTop = () => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div
      className={`relative isolate min-h-dvh bg-[var(--bg-dark)] text-[var(--ink-light)] ${mobileDrawMode ? "mobile-draw-active" : ""
        }`}
    >
      <MandalaCanvas
        ref={mandalaRef}
        symmetrySides={symmetrySides}
        brushType={brushType}
        brushSize={brushSize}
        showGuides={showGuides}
        mobileDrawMode={mobileDrawMode}
        onMobileDrawModeChange={setMobileDrawMode}
        onHistoryChange={setCanUndo}
        onDrawMs={(delta) => trackerRef.current?.recordMandalaDrawMs(delta)}
      />

      {/* Emblema lunar fijo en esquina superior derecha con imagen original e inversión automática */}
      <button
        type="button"
        onClick={handleScrollToTop}
        aria-label="Volver al inicio"
        title="Volver al inicio"
        data-no-draw="true"
        className="moon-return-btn"
      >
        <span aria-hidden="true" className="moon-return-icon" />
      </button>

      <ValoracionDrawer
        open={valoracionOpen}
        onClose={() => setValoracionOpen(false)}
        minDate={minDate}
        maxDate={maxDate}
        returnFocusRef={valoracionTriggerRef}
      />

      <main id="contenido-principal">
        {/* Hero minimalista */}
        <section
          id="inicio"
          data-section="hero_mandala"
          className="hero-shell"
        >
          <header className="flex items-start justify-between gap-3 pt-[10px] pr-16 md:pt-0 md:pr-28 lg:pr-32">
            <h1 className="hero-brand-name select-none">
              <span>JAVIER</span>
              <span>CARRILLO</span>
            </h1>
          </header>

          <div className="pointer-events-none relative mt-auto flex w-full flex-col items-center justify-end gap-5 pt-10 text-center">
            {config.logoVideoUrl ? (
              <video
                src={config.logoVideoUrl}
                autoPlay
                muted
                loop
                playsInline
                aria-label="Identidad visual en movimiento de Tatuando La Mente"
                className="above-mandala max-h-[26dvh] max-w-[min(80vw,22rem)] object-contain"
              />
            ) : null}

            <HeroWishlistForm
              config={config}
              inputRef={heroEmailRef}
              onVideoMatrizClick={() =>
                trackerRef.current?.sendCustomEvent("video_matriz_click")
              }
            />

            <p className="touch-only-text select-none px-8 text-xs tracking-[0.14em] text-[var(--ink-light-muted)]">
              {mobileDrawMode
                ? "Modo dibujo activo · Toca Listo para desplazarte"
                : "Mantén presionado el fondo o abre el ícono para dibujar"}
            </p>

            <div className="pointer-events-auto mt-4 self-start lg:absolute lg:bottom-0 lg:left-0 lg:mt-0">
              <MandalaControls
                symmetrySides={symmetrySides}
                brushType={brushType}
                brushSize={brushSize}
                showGuides={showGuides}
                mobileDrawMode={mobileDrawMode}
                canUndo={canUndo}
                onCycleSymmetry={handleCycleSymmetry}
                onBrushTypeChange={setBrushType}
                onBrushSizeChange={setBrushSize}
                onToggleGuides={() => setShowGuides((prev) => !prev)}
                onMobileDrawModeChange={setMobileDrawMode}
                onUndo={handleUndoMandala}
                onClear={handleClearMandala}
              />
            </div>
          </div>
        </section>

        {/* Sección Video Pilar (solo video o placeholder visual administrado desde /admin) */}
        <section
          id="video-pilar"
          data-section="video_pilar"
          className="editorial-section hairline-top"
        >
          <div className="editorial-container above-mandala max-w-[60rem]">
            {config.videoPilarId ? (
              <div className="video-frame">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${config.videoPilarId}`}
                  title={config.videoPilarTitle}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  onLoad={() =>
                    trackerRef.current?.sendCustomEvent("video_pilar_click")
                  }
                  className="h-full w-full border-0"
                />
              </div>
            ) : (
              <div
                role="region"
                aria-label="Espacio reservado para el Video Pilar"
                className="video-frame flex items-center justify-center"
              >
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 56 56"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="28"
                    cy="28"
                    r="26.5"
                    stroke="rgba(230, 232, 230, 0.45)"
                    strokeWidth="1.25"
                  />
                  <path
                    d="M23 19.5 37.5 28 23 36.5V19.5Z"
                    stroke="rgba(230, 232, 230, 0.45)"
                    strokeWidth="1.25"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
          </div>
        </section>

        {/* Franja clara (#E6E8E6 -> mandala y luna en #000F08) para abrir el panel lateral de Valoración */}
        <section
          id="valoracion"
          data-surface="light"
          data-section="valoracion_tatuaje"
          className="editorial-section surface-light"
        >
          <div className="editorial-container above-mandala flex flex-wrap items-center justify-between gap-8">
            <div className="max-w-[44ch]">
              <p className="mb-3 text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
                AGENDA ABIERTA
              </p>
              <h2 className="section-heading mb-4 text-[var(--ink-dark)]">
                ¿Tienes una idea de tatuaje?
              </h2>
              <p className="text-base text-[var(--ink-dark-muted)]">
                Agenda tu valoración. Atención directa por WhatsApp.
              </p>
            </div>

            <button
              ref={valoracionTriggerRef}
              type="button"
              onClick={() => setValoracionOpen(true)}
              className="cta-gold"
            >
              Agenda tu valoración
            </button>
          </div>
        </section>

        {/* Sección Cierre Wishlist Mentoría */}
        <section
          id="wishlist"
          data-dim-mandala="true"
          data-section="cierre_wishlist"
          className="editorial-section hairline-top"
        >
          <WishlistInline
            config={config}
            onVideoMatrizClick={() =>
              trackerRef.current?.sendCustomEvent("video_matriz_click")
            }
          />
        </section>

        {/* Lienzo libre inferior para seguir dibujando el mandala */}
        <section
          id="lienzo"
          data-mandala-full="true"
          aria-label="Espacio libre para dibujar el mandala"
          className="relative flex min-h-[85dvh] flex-col justify-end px-[var(--gutter-inline)] py-[clamp(1.25rem,3vw,2.25rem)] hairline-top"
        >
          <div className="pointer-events-none flex flex-col items-center gap-4 text-center md:items-start md:text-left">
            <p className="touch-only-text select-none px-8 text-xs tracking-[0.14em] text-[var(--ink-light-muted)]">
              {mobileDrawMode
                ? "Modo dibujo activo · Toca Listo para desplazarte"
                : "Mantén presionado el fondo o abre el ícono para dibujar"}
            </p>

            <div className="pointer-events-auto">
              <MandalaControls
                symmetrySides={symmetrySides}
                brushType={brushType}
                brushSize={brushSize}
                showGuides={showGuides}
                mobileDrawMode={mobileDrawMode}
                canUndo={canUndo}
                hideMobileFab
                onCycleSymmetry={handleCycleSymmetry}
                onBrushTypeChange={setBrushType}
                onBrushSizeChange={setBrushSize}
                onToggleGuides={() => setShowGuides((prev) => !prev)}
                onMobileDrawModeChange={setMobileDrawMode}
                onUndo={handleUndoMandala}
                onClear={handleClearMandala}
              />
            </div>
          </div>
        </section>
      </main>

      <footer className="editorial-section hairline-top py-12">
        <div className="editorial-container above-mandala flex flex-wrap items-baseline justify-between gap-8 text-sm text-[var(--ink-light-muted)]">
          <div className="flex flex-wrap items-center gap-6">
            <span className="font-medium text-[var(--ink-light)]">
              Tatuando La Mente
            </span>
            <a
              href={config.socialLinks.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent-gold)]"
            >
              Instagram
            </a>
            <a
              href={config.socialLinks.youtube}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackerRef.current?.sendCustomEvent("youtube_channel_click")
              }
              className="hover:text-[var(--accent-gold)]"
            >
              YouTube
            </a>
            <a
              href={config.socialLinks.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent-gold)]"
            >
              TikTok
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={() => setValoracionOpen(true)}
              className="cursor-pointer bg-transparent p-0 text-inherit hover:text-[var(--accent-gold)]"
            >
              Agenda tu valoración
            </button>
            <Link href="/privacidad" className="hover:text-[var(--accent-gold)]">
              Privacidad
            </Link>
            <Link href="/terminos" className="hover:text-[var(--accent-gold)]">
              Términos
            </Link>
            <Link href="/cancelacion" className="hover:text-[var(--accent-gold)]">
              Políticas de Cancelación
            </Link>
            <a
              href="https://arkhedev.xyz"
              target="_blank"
              rel="noopener noreferrer"
              className="above-mandala text-[var(--accent-gold)]"
            >
              Desarrollado por Arkhé
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
