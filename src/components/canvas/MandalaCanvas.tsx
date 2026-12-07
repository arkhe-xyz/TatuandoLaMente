"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export type BrushType = "lapiz" | "graffiti" | "pluma";

export interface MandalaCanvasHandle {
  clear: () => void;
  undo: () => void;
}

interface MandalaCanvasProps {
  symmetrySides: number;
  brushType: BrushType;
  brushSize: number;
  showGuides: boolean;
  mobileDrawMode: boolean;
  onMobileDrawModeChange?: (active: boolean) => void;
  onHistoryChange?: (canUndo: boolean) => void;
  onDrawMs?: (deltaMs: number) => void;
}

interface Point {
  x: number;
  y: number;
  t: number;
}

interface GuidePulseState {
  alpha: number;
  rotationRad: number;
  sides: number;
}

interface HoldRingState {
  x: number;
  y: number;
  progress: number;
}

interface DabOffset {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      "button, a, input, textarea, select, label, dialog, iframe, video, [data-no-draw='true']"
    )
  );
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function sampleQuadraticPoints(
  p0: Point,
  ctrl: Point,
  p1: Point,
  stepPx: number
): Array<{ x: number; y: number }> {
  const approxLen =
    Math.hypot(ctrl.x - p0.x, ctrl.y - p0.y) +
    Math.hypot(p1.x - ctrl.x, p1.y - ctrl.y);
  const steps = Math.max(2, Math.ceil(approxLen / stepPx));
  const pts: Array<{ x: number; y: number }> = [];

  for (let s = 0; s <= steps; s += 1) {
    const t = s / steps;
    const inv = 1 - t;
    pts.push({
      x: inv * inv * p0.x + 2 * inv * t * ctrl.x + t * t * p1.x,
      y: inv * inv * p0.y + 2 * inv * t * ctrl.y + t * t * p1.y,
    });
  }

  return pts;
}

export const MandalaCanvas = forwardRef<MandalaCanvasHandle, MandalaCanvasProps>(
  function MandalaCanvas(
    {
      symmetrySides,
      brushType,
      brushSize,
      showGuides,
      mobileDrawMode,
      onMobileDrawModeChange,
      onHistoryChange,
      onDrawMs,
    },
    ref
  ) {
    const visibleCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const historyRef = useRef<ImageData[]>([]);
    const symmetryRef = useRef<number>(symmetrySides);
    const brushTypeRef = useRef<BrushType>(brushType);
    const brushSizeRef = useRef<number>(brushSize);
    const showGuidesRef = useRef<boolean>(showGuides);
    const mobileDrawModeRef = useRef<boolean>(mobileDrawMode);
    const onMobileDrawModeChangeRef = useRef(onMobileDrawModeChange);
    const onHistoryChangeRef = useRef(onHistoryChange);
    const onDrawMsRef = useRef(onDrawMs);
    const rafScheduledRef = useRef(false);
    const guidePulseRef = useRef<GuidePulseState | null>(null);
    const guideRafRef = useRef<number | null>(null);
    const holdRingRef = useRef<HoldRingState | null>(null);
    const scrollProgressRef = useRef<number>(0);
    const dimFactorRef = useRef<number>(1);
    const didMountRef = useRef(false);

    symmetryRef.current = symmetrySides;
    brushTypeRef.current = brushType;
    brushSizeRef.current = brushSize;
    showGuidesRef.current = showGuides;
    mobileDrawModeRef.current = mobileDrawMode;
    onMobileDrawModeChangeRef.current = onMobileDrawModeChange;
    onHistoryChangeRef.current = onHistoryChange;
    onDrawMsRef.current = onDrawMs;

    const pushHistorySnapshot = () => {
      const mask = maskCanvasRef.current;
      if (!mask || mask.width === 0 || mask.height === 0) return;
      const maskCtx = mask.getContext("2d");
      if (!maskCtx) return;

      const snapshot = maskCtx.getImageData(0, 0, mask.width, mask.height);
      historyRef.current.push(snapshot);
      if (historyRef.current.length > 25) {
        historyRef.current.shift();
      }
      onHistoryChangeRef.current?.(true);
    };

    const compositeFrame = () => {
      rafScheduledRef.current = false;
      const visible = visibleCanvasRef.current;
      const mask = maskCanvasRef.current;
      if (!visible || !mask) return;

      const ctx = visible.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = visible.width;
      const height = visible.height;
      const t = scrollProgressRef.current;
      const dim = dimFactorRef.current;

      // In Hero & #lienzo (t=0): pure white (#FFFFFF) over #080908 carbon black.
      // In middle reading sections (t=1): neutral gray rgb(210, 210, 210) dimmed cleanly.
      const channel = Math.round(255 - t * 45);
      const inkColor = `rgb(${channel}, ${channel}, ${channel})`;

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Copy accumulated stroke mask (dimmed in 2D canvas so CSS opacity remains 1)
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = dim;
      ctx.drawImage(mask, 0, 0);
      ctx.globalAlpha = 1;

      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = inkColor;
      ctx.fillRect(0, 0, width, height);

      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      const radius = Math.hypot(cx, cy);

      // Persistent radial guides when toggle is active (ray 0 always points straight up)
      if (showGuidesRef.current) {
        const sides = Math.max(5, Math.min(9, symmetryRef.current));
        const angleStep = (Math.PI * 2) / sides;

        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(cx, cy);
        ctx.strokeStyle = inkColor;
        ctx.globalAlpha = 0.22 * dim;
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, 28, 0, Math.PI * 2);
        for (let i = 0; i < sides; i += 1) {
          const theta = -Math.PI / 2 + i * angleStep;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(theta) * radius, Math.sin(theta) * radius);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Subtle radial guide pulse when symmetry changes
      const pulse = guidePulseRef.current;
      if (pulse && pulse.alpha > 0) {
        const angleStep = (Math.PI * 2) / pulse.sides;

        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.translate(cx, cy);
        ctx.rotate(pulse.rotationRad);
        ctx.strokeStyle = inkColor;
        ctx.globalAlpha = pulse.alpha * dim;
        ctx.lineWidth = 1;

        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        for (let i = 0; i < pulse.sides; i += 1) {
          const theta = -Math.PI / 2 + i * angleStep;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(theta) * radius, Math.sin(theta) * radius);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Short-hold tactile progress ring for mobile drawing
      const holdRing = holdRingRef.current;
      if (holdRing && holdRing.progress > 0) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.strokeStyle = inkColor;
        ctx.globalAlpha = 0.8;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(
          holdRing.x,
          holdRing.y,
          22,
          -Math.PI / 2,
          -Math.PI / 2 + Math.PI * 2 * holdRing.progress
        );
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    };

    const scheduleComposite = () => {
      if (rafScheduledRef.current) return;
      rafScheduledRef.current = true;
      window.requestAnimationFrame(compositeFrame);
    };

    useImperativeHandle(
      ref,
      () => ({
        clear: () => {
          const mask = maskCanvasRef.current;
          if (mask) {
            pushHistorySnapshot();
            const maskCtx = mask.getContext("2d");
            maskCtx?.clearRect(0, 0, mask.width, mask.height);
          }
          scheduleComposite();
        },
        undo: () => {
          const mask = maskCanvasRef.current;
          const snapshot = historyRef.current.pop();
          if (mask && snapshot) {
            const maskCtx = mask.getContext("2d");
            if (
              maskCtx &&
              snapshot.width === mask.width &&
              snapshot.height === mask.height
            ) {
              maskCtx.putImageData(snapshot, 0, 0);
            }
          }
          onHistoryChangeRef.current?.(historyRef.current.length > 0);
          scheduleComposite();
        },
      }),
      []
    );

    useEffect(() => {
      scheduleComposite();
    }, [showGuides]);

    useEffect(() => {
      if (!didMountRef.current) {
        didMountRef.current = true;
        return;
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        guidePulseRef.current = null;
        scheduleComposite();
        return;
      }

      if (guideRafRef.current !== null) {
        window.cancelAnimationFrame(guideRafRef.current);
      }

      const startTime = performance.now();
      const durationMs = 650;
      const sides = Math.max(5, Math.min(9, symmetrySides));

      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = easeOutCubic(progress);

        if (progress < 1) {
          guidePulseRef.current = {
            alpha: Math.sin(progress * Math.PI) * 0.34,
            rotationRad: (1 - eased) * -0.28,
            sides,
          };
          compositeFrame();
          guideRafRef.current = window.requestAnimationFrame(step);
        } else {
          guidePulseRef.current = null;
          guideRafRef.current = null;
          compositeFrame();
        }
      };

      guideRafRef.current = window.requestAnimationFrame(step);

      return () => {
        if (guideRafRef.current !== null) {
          window.cancelAnimationFrame(guideRafRef.current);
          guideRafRef.current = null;
        }
        guidePulseRef.current = null;
      };
    }, [symmetrySides]);

    useEffect(() => {
      const visible = visibleCanvasRef.current;
      if (!visible) return;

      const mask = document.createElement("canvas");
      maskCanvasRef.current = mask;

      const resizeCanvases = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.floor(window.innerWidth * dpr));
        const h = Math.max(1, Math.floor(window.innerHeight * dpr));
        const dimensionsChanged = mask.width !== w || mask.height !== h;

        let snapshot: HTMLCanvasElement | null = null;
        if (mask.width > 0 && mask.height > 0) {
          snapshot = document.createElement("canvas");
          snapshot.width = mask.width;
          snapshot.height = mask.height;
          snapshot.getContext("2d")?.drawImage(mask, 0, 0);
        }

        visible.width = w;
        visible.height = h;
        mask.width = w;
        mask.height = h;

        const maskCtx = mask.getContext("2d");
        if (maskCtx && snapshot) {
          maskCtx.drawImage(snapshot, 0, 0, w, h);
        }

        if (dimensionsChanged) {
          historyRef.current = [];
          onHistoryChangeRef.current?.(false);
        }

        scheduleComposite();
      };

      resizeCanvases();

      const isLowerFormField = (el: EventTarget | null): boolean =>
        el instanceof HTMLElement &&
        el.matches("input, textarea, select") &&
        Boolean(el.closest("[data-dim-mandala='true']"));

      const updateOpacity = (formFocused: boolean) => {
        const vh = Math.max(1, window.innerHeight);
        const scrollT = Math.max(
          0,
          Math.min(1, (window.scrollY - vh * 0.15) / (vh * 0.6))
        );

        let bottomFullT = 0;
        const fullSection = document.querySelector<HTMLElement>(
          "[data-mandala-full='true']"
        );
        if (fullSection) {
          const rect = fullSection.getBoundingClientRect();
          const visiblePx = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
          if (visiblePx > 0) {
            bottomFullT = Math.max(0, Math.min(1, visiblePx / (vh * 0.55)));
          }
        }

        const effectiveT = Math.max(0, scrollT * (1 - bottomFullT));
        const lowerTarget = formFocused ? 0.14 : 0.28;
        const nextDim = 1 - effectiveT * (1 - lowerTarget);
        if (
          Math.abs(nextDim - dimFactorRef.current) > 0.002 ||
          Math.abs(effectiveT - scrollProgressRef.current) > 0.002
        ) {
          scrollProgressRef.current = effectiveT;
          dimFactorRef.current = nextDim;
          scheduleComposite();
        }
      };

      const handleScrollOrResizeOpacity = () => {
        updateOpacity(isLowerFormField(document.activeElement));
      };

      const handleFocusIn = (e: FocusEvent) => {
        updateOpacity(isLowerFormField(e.target));
      };

      const handleFocusOut = (e: FocusEvent) => {
        updateOpacity(isLowerFormField(e.relatedTarget));
      };

      const handleResize = () => {
        resizeCanvases();
        handleScrollOrResizeOpacity();
      };

      updateOpacity(isLowerFormField(document.activeElement));

      let activePointerId: number | null = null;
      let prevPoint: Point | null = null;
      let prevMid: Point | null = null;
      let strokeSnapshotSaved = false;

      let pendingHold: {
        pointerId: number;
        startX: number;
        startY: number;
        currX: number;
        currY: number;
        startedAt: number;
        rafId: number;
      } | null = null;

      const cancelPendingHold = () => {
        if (!pendingHold) return;
        window.cancelAnimationFrame(pendingHold.rafId);
        pendingHold = null;
        if (holdRingRef.current) {
          holdRingRef.current = null;
          scheduleComposite();
        }
      };

      const drawSymmetricSegment = (
        p0: Point,
        ctrl: Point,
        p1: Point,
        velocity: number
      ) => {
        const maskCtx = mask.getContext("2d");
        if (!maskCtx) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight / 2;
        const n = Math.max(5, Math.min(9, symmetryRef.current));
        const angleStep = (Math.PI * 2) / n;
        const activeBrush = brushTypeRef.current;
        const baseSize = Math.max(1, Math.min(12, brushSizeRef.current));

        const r0x = p0.x - cx;
        const r0y = p0.y - cy;
        const rcx = ctrl.x - cx;
        const rcy = ctrl.y - cy;
        const r1x = p1.x - cx;
        const r1y = p1.y - cy;

        const dabs: DabOffset[] = [];
        if (activeBrush === "lapiz") {
          const pts = sampleQuadraticPoints(p0, ctrl, p1, 2.2);
          const spread = Math.max(0.7, baseSize * 0.45);
          for (let j = 0; j < pts.length; j += 1) {
            const pt = pts[j];
            for (let g = 0; g < 3; g += 1) {
              const ang = Math.random() * Math.PI * 2;
              const rad = Math.random() * spread;
              dabs.push({
                x: pt.x - cx + Math.cos(ang) * rad,
                y: pt.y - cy + Math.sin(ang) * rad,
                r: Math.max(0.45, baseSize * (0.16 + Math.random() * 0.16)),
                alpha: 0.22 + Math.random() * 0.28,
              });
            }
          }
        } else if (activeBrush === "graffiti") {
          const pts = sampleQuadraticPoints(p0, ctrl, p1, 3.2);
          const maxRadius = baseSize * 2.1 + 4;
          const densityFactor = Math.max(0.55, Math.min(1.4, 1.25 - velocity * 0.2));
          const perStep = Math.max(4, Math.round((4 + baseSize * 1.4) * densityFactor));
          for (let j = 0; j < pts.length; j += 1) {
            const pt = pts[j];
            for (let s = 0; s < perStep; s += 1) {
              const ang = Math.random() * Math.PI * 2;
              const rad = Math.pow(Math.random(), 1.6) * maxRadius;
              dabs.push({
                x: pt.x - cx + Math.cos(ang) * rad,
                y: pt.y - cy + Math.sin(ang) * rad,
                r: 0.55 + Math.random() * (0.65 + baseSize * 0.08),
                alpha: 0.18 + Math.random() * 0.36,
              });
            }
          }
        }

        const plumaWidth = Math.max(
          0.9,
          baseSize * Math.max(0.55, Math.min(1.3, 1.15 - velocity * 0.22))
        );
        const lapizCoreWidth = Math.max(0.75, baseSize * 0.7);

        maskCtx.save();
        maskCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        maskCtx.strokeStyle = "#ffffff";
        maskCtx.fillStyle = "#ffffff";
        maskCtx.lineCap = "round";
        maskCtx.lineJoin = "round";

        const renderSector = () => {
          if (activeBrush === "pluma") {
            maskCtx.globalAlpha = 1;
            maskCtx.lineWidth = plumaWidth;
            maskCtx.beginPath();
            maskCtx.moveTo(r0x, r0y);
            maskCtx.quadraticCurveTo(rcx, rcy, r1x, r1y);
            maskCtx.stroke();
            return;
          }

          if (activeBrush === "lapiz") {
            maskCtx.globalAlpha = 0.52;
            maskCtx.lineWidth = lapizCoreWidth;
            maskCtx.beginPath();
            maskCtx.moveTo(r0x, r0y);
            maskCtx.quadraticCurveTo(rcx, rcy, r1x, r1y);
            maskCtx.stroke();

            for (let d = 0; d < dabs.length; d += 1) {
              const dab = dabs[d];
              maskCtx.globalAlpha = dab.alpha;
              maskCtx.beginPath();
              maskCtx.arc(dab.x, dab.y, dab.r, 0, Math.PI * 2);
              maskCtx.fill();
            }
            return;
          }

          for (let d = 0; d < dabs.length; d += 1) {
            const dab = dabs[d];
            maskCtx.globalAlpha = dab.alpha;
            maskCtx.beginPath();
            maskCtx.arc(dab.x, dab.y, dab.r, 0, Math.PI * 2);
            maskCtx.fill();
          }
        };

        for (let i = 0; i < n; i += 1) {
          const theta = i * angleStep;

          maskCtx.save();
          maskCtx.translate(cx, cy);
          maskCtx.rotate(theta);
          renderSector();

          maskCtx.scale(-1, 1);
          renderSector();
          maskCtx.restore();
        }

        maskCtx.restore();
        scheduleComposite();
      };

      const handlePointerDown = (e: PointerEvent) => {
        if (e.button !== 0 && e.pointerType === "mouse") return;
        if (isInteractiveTarget(e.target)) return;

        if (e.pointerType === "touch" && !mobileDrawModeRef.current) {
          cancelPendingHold();
          const holdDurationMs = 380;
          const startedAt = performance.now();

          const tickHold = (now: number) => {
            if (!pendingHold) return;
            const elapsed = now - pendingHold.startedAt;

            if (elapsed >= holdDurationMs) {
              const id = pendingHold.pointerId;
              const x = pendingHold.currX;
              const y = pendingHold.currY;
              pendingHold = null;
              holdRingRef.current = null;

              if (
                typeof navigator !== "undefined" &&
                typeof navigator.vibrate === "function"
              ) {
                navigator.vibrate(12);
              }

              mobileDrawModeRef.current = true;
              onMobileDrawModeChangeRef.current?.(true);

              activePointerId = id;
              strokeSnapshotSaved = false;
              const pt: Point = { x, y, t: now };
              prevPoint = pt;
              prevMid = pt;
              scheduleComposite();
              return;
            }

            if (elapsed > 110) {
              holdRingRef.current = {
                x: pendingHold.currX,
                y: pendingHold.currY,
                progress: (elapsed - 110) / (holdDurationMs - 110),
              };
              scheduleComposite();
            }

            pendingHold.rafId = window.requestAnimationFrame(tickHold);
          };

          pendingHold = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            currX: e.clientX,
            currY: e.clientY,
            startedAt,
            rafId: window.requestAnimationFrame(tickHold),
          };
          return;
        }

        activePointerId = e.pointerId;
        strokeSnapshotSaved = false;
        const pt: Point = { x: e.clientX, y: e.clientY, t: performance.now() };
        prevPoint = pt;
        prevMid = pt;
      };

      const handlePointerMove = (e: PointerEvent) => {
        if (pendingHold && e.pointerId === pendingHold.pointerId) {
          pendingHold.currX = e.clientX;
          pendingHold.currY = e.clientY;
          if (
            Math.hypot(
              e.clientX - pendingHold.startX,
              e.clientY - pendingHold.startY
            ) > 10
          ) {
            cancelPendingHold();
          }
          return;
        }

        if (activePointerId !== e.pointerId || !prevPoint || !prevMid) return;

        const now = performance.now();
        const curr: Point = { x: e.clientX, y: e.clientY, t: now };
        const dx = curr.x - prevPoint.x;
        const dy = curr.y - prevPoint.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 1.5) return;

        const dt = Math.max(1, now - prevPoint.t);
        const velocity = dist / dt;

        const mid: Point = {
          x: (prevPoint.x + curr.x) / 2,
          y: (prevPoint.y + curr.y) / 2,
          t: now,
        };

        if (!strokeSnapshotSaved) {
          pushHistorySnapshot();
          strokeSnapshotSaved = true;
        }

        drawSymmetricSegment(prevMid, prevPoint, mid, velocity);
        onDrawMsRef.current?.(dt);

        prevPoint = curr;
        prevMid = mid;
      };

      const endStroke = (e: PointerEvent) => {
        if (pendingHold && e.pointerId === pendingHold.pointerId) {
          cancelPendingHold();
        }
        if (activePointerId !== e.pointerId) return;
        activePointerId = null;
        prevPoint = null;
        prevMid = null;
      };

      const handleScroll = () => {
        cancelPendingHold();
        handleScrollOrResizeOpacity();
      };

      const handleTouchMovePreventScroll = (e: TouchEvent) => {
        if (!mobileDrawModeRef.current) return;
        if (isInteractiveTarget(e.target)) return;
        if (e.cancelable) e.preventDefault();
      };

      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerup", endStroke, { passive: true });
      window.addEventListener("pointercancel", endStroke, { passive: true });
      window.addEventListener("touchmove", handleTouchMovePreventScroll, {
        passive: false,
      });
      window.addEventListener("scroll", handleScroll, { passive: true });
      window.addEventListener("resize", handleResize, { passive: true });
      document.addEventListener("focusin", handleFocusIn);
      document.addEventListener("focusout", handleFocusOut);

      return () => {
        cancelPendingHold();
        window.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerup", endStroke);
        window.removeEventListener("pointercancel", endStroke);
        window.removeEventListener("touchmove", handleTouchMovePreventScroll);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
        document.removeEventListener("focusin", handleFocusIn);
        document.removeEventListener("focusout", handleFocusOut);
      };
    }, []);

    return (
      <canvas
        ref={visibleCanvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-20 h-dvh w-dvw mix-blend-difference"
      />
    );
  }
);
