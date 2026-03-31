import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate, spring } from "remotion";

interface IntroProps {
  brandName: string;
  tagline: string;
  backgroundColor: string;
  accentColor: string;
}

export const Intro: React.FC<IntroProps> = ({
  brandName,
  tagline,
  backgroundColor,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Brand name entrance
  const brandProgress = spring({ frame, fps, config: { damping: 14, stiffness: 120 }, delay: 5 });
  const brandY = interpolate(brandProgress, [0, 1], [60, 0]);

  // Tagline entrance
  const taglineProgress = spring({ frame, fps, config: { damping: 16, stiffness: 100 }, delay: 12 });
  const taglineOpacity = interpolate(taglineProgress, [0, 1], [0, 1]);

  // Accent line width
  const lineProgress = spring({ frame, fps, config: { damping: 12, stiffness: 80 }, delay: 8 });
  const lineWidth = interpolate(lineProgress, [0, 1], [0, 200]);

  // Exit fade
  const exitStart = durationInFrames - fps * 0.4;
  const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 16,
        opacity: exitOpacity,
      }}
    >
      {/* Accent line */}
      <div
        style={{
          width: lineWidth,
          height: 4,
          backgroundColor: accentColor,
          borderRadius: 2,
          marginBottom: 8,
        }}
      />

      {/* Brand name */}
      <div
        style={{
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Arial Black', sans-serif",
          fontSize: 96,
          fontWeight: 900,
          color: "white",
          letterSpacing: -3,
          transform: `translateY(${brandY}px)`,
          opacity: brandProgress,
        }}
      >
        {brandName}
      </div>

      {/* Tagline */}
      {tagline ? (
        <div
          style={{
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Arial', sans-serif",
            fontSize: 36,
            fontWeight: 300,
            color: "rgba(255,255,255,0.75)",
            letterSpacing: 2,
            opacity: taglineOpacity,
          }}
        >
          {tagline}
        </div>
      ) : null}

      {/* Bottom accent line */}
      <div
        style={{
          width: lineWidth,
          height: 4,
          backgroundColor: accentColor,
          borderRadius: 2,
          marginTop: 8,
        }}
      />
    </AbsoluteFill>
  );
};
