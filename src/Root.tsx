import React from "react";
import { Composition } from "remotion";
import { MainVideo } from "./compositions/MainVideo";
import { GeniusVideoSchema, GeniusVideoProps } from "./schema";

const DEFAULT_PROPS: GeniusVideoProps = {
  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  width: 1080,
  height: 1920,
  fps: 30,
  subtitles: {
    enabled: true,
    captions: [
      { text: "Bienvenido a GENIUS", startMs: 500, endMs: 2000, timestampMs: null, confidence: null },
      { text: "Tu pipeline de video", startMs: 2200, endMs: 4000, timestampMs: null, confidence: null },
      { text: "completamente automatizado", startMs: 4200, endMs: 6500, timestampMs: null, confidence: null },
    ],
  },
  intro: {
    enabled: true,
    durationSeconds: 3,
    brandName: "GENIUS",
    tagline: "Video Automation",
    backgroundColor: "#0a0a0a",
    accentColor: "#9b59b6",
  },
  outro: {
    enabled: true,
    durationSeconds: 3,
    cta: "Síguenos",
    handle: "@genius.ai",
    backgroundColor: "#0a0a0a",
    accentColor: "#9b59b6",
  },
  branding: {
    enabled: false,
    logoUrl: "",
    position: "top-right",
    opacity: 0.85,
    sizePx: 80,
  },
  broll: {
    enabled: false,
    clips: [],
  },
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="GeniusVideo"
      component={MainVideo}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={DEFAULT_PROPS}
      schema={GeniusVideoSchema}
    />
  );
};
