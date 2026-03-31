import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from "remotion";

interface OutroProps {
  cta: string;
  handle: string;
  backgroundColor: string;
  accentColor: string;
}

export const Outro: React.FC<OutroProps> = ({ cta, handle, backgroundColor, accentColor }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const ctaProgress = spring({ frame, fps, config: { damping: 14, stiffness: 100 }, delay: 5 });
  const ctaY = interpolate(ctaProgress, [0, 1], [50, 0]);

  const handleProgress = spring({ frame, fps, config: { damping: 16, stiffness: 90 }, delay: 14 });
  const handleOpacity = interpolate(handleProgress, [0, 1], [0, 1]);

  // Pulsing accent circle
  const pulseScale = interpolate(
    Math.sin((frame / fps) * Math.PI * 2),
    [-1, 1],
    [0.95, 1.05]
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        gap: 24,
      }}
    >
      {/* Pulsing circle */}
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: "50%",
          border: `6px solid ${accentColor}`,
          transform: `scale(${pulseScale})`,
          marginBottom: 8,
        }}
      />

      {/* CTA */}
      <div
        style={{
          fontFamily: "-apple-system, BlinkMacSystemFont, 'Arial Black', sans-serif",
          fontSize: 72,
          fontWeight: 800,
          color: "white",
          textAlign: "center",
          lineHeight: 1.1,
          padding: "0 40px",
          transform: `translateY(${ctaY}px)`,
          opacity: ctaProgress,
        }}
      >
        {cta}
      </div>

      {/* Handle / username */}
      {handle ? (
        <div
          style={{
            fontFamily: "-apple-system, BlinkMacSystemFont, 'Arial', sans-serif",
            fontSize: 40,
            fontWeight: 400,
            color: accentColor,
            opacity: handleOpacity,
          }}
        >
          {handle}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
