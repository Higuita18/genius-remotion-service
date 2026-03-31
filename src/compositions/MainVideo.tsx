import React from "react";
import {
  AbsoluteFill,
  Sequence,
  Video,
  useVideoConfig,
  OffthreadVideo,
} from "remotion";
import { GeniusVideoProps } from "../schema";
import { CaptionOverlay } from "./components/CaptionOverlay";
import { Intro } from "./components/Intro";
import { Outro } from "./components/Outro";
import { Branding } from "./components/Branding";

export const MainVideo: React.FC<GeniusVideoProps> = ({
  videoUrl,
  fps,
  subtitles,
  intro,
  outro,
  branding,
  broll,
}) => {
  const { durationInFrames } = useVideoConfig();

  const introFrames = intro.enabled ? Math.round(intro.durationSeconds * fps) : 0;
  const outroFrames = outro.enabled ? Math.round(outro.durationSeconds * fps) : 0;
  const mainVideoDuration = durationInFrames - introFrames - outroFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* ── INTRO ── */}
      {intro.enabled && (
        <Sequence from={0} durationInFrames={introFrames}>
          <Intro
            brandName={intro.brandName}
            tagline={intro.tagline}
            backgroundColor={intro.backgroundColor}
            accentColor={intro.accentColor}
          />
        </Sequence>
      )}

      {/* ── MAIN VIDEO ── */}
      <Sequence from={introFrames} durationInFrames={mainVideoDuration}>
        <AbsoluteFill>
          {/* Main HeyGen video */}
          <OffthreadVideo
            src={videoUrl}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />

          {/* B-roll clips overlay */}
          {broll.enabled &&
            broll.clips.map((clip, i) => {
              const clipFrom = Math.round((clip.startMs / 1000) * fps);
              const clipDuration = Math.round((clip.durationMs / 1000) * fps);
              return (
                <Sequence key={i} from={clipFrom} durationInFrames={clipDuration}>
                  <AbsoluteFill style={{ opacity: clip.opacity }}>
                    <OffthreadVideo
                      src={clip.url}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </AbsoluteFill>
                </Sequence>
              );
            })}

          {/* Subtitles */}
          {subtitles.enabled && subtitles.captions.length > 0 && (
            <AbsoluteFill
              style={{
                justifyContent: "center",
                alignItems: "center",
                paddingTop: "20%",
              }}
            >
              <CaptionOverlay captions={subtitles.captions} />
            </AbsoluteFill>
          )}

          {/* Branding logo */}
          {branding.enabled && (
            <Branding
              logoUrl={branding.logoUrl}
              position={branding.position}
              opacity={branding.opacity}
              sizePx={branding.sizePx}
            />
          )}
        </AbsoluteFill>
      </Sequence>

      {/* ── OUTRO ── */}
      {outro.enabled && (
        <Sequence from={introFrames + mainVideoDuration} durationInFrames={outroFrames}>
          <Outro
            cta={outro.cta}
            handle={outro.handle}
            backgroundColor={outro.backgroundColor}
            accentColor={outro.accentColor}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
