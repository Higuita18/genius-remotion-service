import React from "react";
import { Img, useCurrentFrame, interpolate } from "remotion";

interface BrandingProps {
  logoUrl: string;
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  opacity: number;
  sizePx: number;
}

export const Branding: React.FC<BrandingProps> = ({ logoUrl, position, opacity, sizePx }) => {
  const frame = useCurrentFrame();

  // Fade in during first 20 frames
  const fadeIn = interpolate(frame, [0, 20], [0, opacity], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (!logoUrl) return null;

  const isTop = position.startsWith("top");
  const isLeft = position.endsWith("left");

  return (
    <div
      style={{
        position: "absolute",
        top: isTop ? 32 : undefined,
        bottom: isTop ? undefined : 32,
        left: isLeft ? 32 : undefined,
        right: isLeft ? undefined : 32,
        opacity: fadeIn,
        zIndex: 10,
      }}
    >
      <Img
        src={logoUrl}
        style={{ width: sizePx, height: sizePx, objectFit: "contain" }}
      />
    </div>
  );
};
