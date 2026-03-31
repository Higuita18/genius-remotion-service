import React from "react";
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import { Caption } from "../../schema";

interface Props {
  captions: Caption[];
}

const ANIM_IN = 8;
const ANIM_OUT = 10;
const BOLD_SIZE = 72;
const SMALL_SIZE = 42;
const STACK_GAP_S = 1.2;
const SECTION_GAP_S = 2.5;

const fontFamily =
  "-apple-system, BlinkMacSystemFont, 'Helvetica Neue', 'Arial Black', sans-serif";

const easeOut = (t: number) =>
  Easing.out(Easing.quad)(Math.min(Math.max(t, 0), 1));

export const CaptionOverlay: React.FC<Props> = ({ captions }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tMs = t * 1000;

  if (!captions || captions.length === 0) return null;

  // Find active caption by ms timestamps
  let currIdx = -1;
  for (let i = captions.length - 1; i >= 0; i--) {
    if (captions[i].startMs <= tMs) {
      currIdx = i;
      break;
    }
  }
  if (currIdx < 0) return null;

  const curr = captions[currIdx];
  // Hide if we've passed the end
  if (tMs > curr.endMs + 200) return null;

  const prevIdx = currIdx - 1;
  const nextIdx = currIdx + 1;
  const prev = prevIdx >= 0 ? captions[prevIdx] : null;
  const next = nextIdx < captions.length ? captions[nextIdx] : null;

  const fCurr = Math.round((curr.startMs / 1000) * fps);
  const fNext = next ? Math.round((next.startMs / 1000) * fps) : Infinity;

  const gapPrevToCurr = prev ? (curr.startMs - prev.startMs) / 1000 : 0;
  const showStack =
    prev !== null &&
    gapPrevToCurr >= STACK_GAP_S &&
    gapPrevToCurr < SECTION_GAP_S;

  const gapCurrToNext = next ? (next.startMs - curr.startMs) / 1000 : 999;
  const nextHasStarted = next !== null && frame >= fNext;
  const showNext = nextHasStarted && gapCurrToNext < SECTION_GAP_S;

  const currIsBold = showStack;

  // Animations
  const prevEnterP = easeOut((frame - fCurr) / ANIM_IN);
  const prevExitP = easeOut((frame - fNext) / ANIM_OUT);
  const prevOpacity = showStack ? prevEnterP * (1 - prevExitP) : 0;
  const prevSlideY = interpolate(prevEnterP, [0, 1], [-10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const currEnterP = easeOut((frame - fCurr) / ANIM_IN);
  const currExitP = easeOut((frame - fNext) / ANIM_OUT);
  const currOpacity = currEnterP * (1 - currExitP);
  const currSlideY = interpolate(currEnterP, [0, 1], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const nextEnterP = next ? easeOut((frame - fNext) / ANIM_IN) : 0;
  const nextOpacity = showNext ? nextEnterP : 0;
  const nextSlideY = interpolate(nextEnterP, [0, 1], [15, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 8,
        padding: "0 50px",
      }}
    >
      {/* PREV — small context above */}
      {showStack && prev && (
        <div
          style={{
            fontFamily,
            fontSize: SMALL_SIZE,
            fontWeight: 400,
            color: "white",
            textAlign: "center",
            lineHeight: 1.2,
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
            opacity: prevOpacity,
            transform: `translateY(${prevSlideY}px)`,
          }}
        >
          {prev.text}
        </div>
      )}

      {/* CURR — main line */}
      <div
        style={{
          fontFamily,
          fontSize: currIsBold ? BOLD_SIZE : SMALL_SIZE,
          fontWeight: currIsBold ? 800 : 400,
          color: "white",
          textAlign: "center",
          lineHeight: 1.15,
          letterSpacing: currIsBold ? -1 : 0,
          textShadow: "0 2px 12px rgba(0,0,0,0.9)",
          opacity: currOpacity,
          transform: `translateY(${currSlideY}px)`,
        }}
      >
        {curr.text}
      </div>

      {/* NEXT — small preview below */}
      {showNext && next && (
        <div
          style={{
            fontFamily,
            fontSize: SMALL_SIZE,
            fontWeight: 400,
            color: "rgba(255,255,255,0.75)",
            textAlign: "center",
            lineHeight: 1.2,
            textShadow: "0 2px 8px rgba(0,0,0,0.8)",
            opacity: nextOpacity,
            transform: `translateY(${nextSlideY}px)`,
          }}
        >
          {next.text}
        </div>
      )}
    </div>
  );
};
