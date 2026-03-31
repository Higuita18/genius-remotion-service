import express, { Request, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import os from "os";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import OpenAI from "openai";
import { GeniusVideoSchema, Caption } from "./schema";

const app = express();
app.use(express.json({ limit: "500mb" }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB
});

const PORT = process.env.PORT || 3000;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || "";

// ─── Remotion bundle cache ───────────────────────────────────────────────────
let bundleLocation: string | null = null;

async function getBundle(): Promise<string> {
  if (bundleLocation) return bundleLocation;
  console.log("📦 Bundling Remotion project...");
  bundleLocation = await bundle({
    entryPoint: path.join(__dirname, "index.ts"),
    webpackOverride: (config) => config,
  });
  console.log("✅ Bundle ready at:", bundleLocation);
  return bundleLocation;
}

// ─── Auto-transcription via OpenAI Whisper ──────────────────────────────────
async function transcribeVideo(videoPath: string): Promise<Caption[]> {
  if (!OPENAI_API_KEY) {
    console.warn("⚠️  OPENAI_API_KEY not set — skipping transcription");
    return [];
  }

  const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

  console.log("🎙️  Transcribing with Whisper...");
  const transcription = await openai.audio.transcriptions.create({
    file: fs.createReadStream(videoPath) as any,
    model: "whisper-1",
    response_format: "verbose_json",
    timestamp_granularities: ["word"],
    language: "es",
  });

  const captions: Caption[] = [];

  // Build captions from word-level timestamps — group into short phrases
  const words = (transcription as any).words as Array<{
    word: string;
    start: number;
    end: number;
  }>;

  if (!words || words.length === 0) return [];

  const MAX_WORDS_PER_CAPTION = 5;
  const MAX_DURATION_S = 2.5;

  let group: typeof words = [];
  let groupStart = words[0].start;

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    group.push(w);

    const groupDuration = w.end - groupStart;
    const isLastWord = i === words.length - 1;
    const reachedMax =
      group.length >= MAX_WORDS_PER_CAPTION || groupDuration >= MAX_DURATION_S;

    if (reachedMax || isLastWord) {
      captions.push({
        text: group.map((g) => g.word).join(" ").trim(),
        startMs: Math.round(groupStart * 1000),
        endMs: Math.round(w.end * 1000),
        timestampMs: Math.round(groupStart * 1000),
        confidence: null,
      });
      group = [];
      if (i + 1 < words.length) groupStart = words[i + 1].start;
    }
  }

  console.log(`✅ Transcribed ${captions.length} caption segments`);
  return captions;
}

// ─── Health check ────────────────────────────────────────────────────────────
app.get("/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", service: "genius-remotion-service" });
});

// ─── Main render endpoint ────────────────────────────────────────────────────
app.post("/render", upload.single("video"), async (req: Request, res: Response) => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "genius-"));
  const outputPath = path.join(tmpDir, "output.mp4");
  let videoFilePath: string | null = null;

  try {
    // Parse config from body or form field
    let rawConfig: Record<string, unknown> = {};
    if (req.body.config) {
      rawConfig = typeof req.body.config === "string"
        ? JSON.parse(req.body.config)
        : req.body.config;
    } else {
      rawConfig = req.body;
    }

    // If video file was uploaded, save to disk and use as local source
    if (req.file) {
      videoFilePath = path.join(tmpDir, "input.mp4");
      fs.writeFileSync(videoFilePath, req.file.buffer);
      rawConfig.videoUrl = `file://${videoFilePath}`;
    }

    // Validate and parse with Zod
    const parsed = GeniusVideoSchema.parse(rawConfig);

    // Auto-transcribe if enabled and no captions provided
    if (
      parsed.subtitles.enabled &&
      parsed.subtitles.captions.length === 0 &&
      videoFilePath
    ) {
      console.log("🤖 No captions provided — auto-transcribing...");
      parsed.subtitles.captions = await transcribeVideo(videoFilePath);
    }

    // Get video duration to set composition length
    let videoDurationSec = 30; // fallback
    try {
      const { getVideoMetadata } = await import("@remotion/media-utils");
      // If video is remote URL, fetch duration
      if (!videoFilePath) {
        // We'll rely on calculateMetadata in the composition
      }
    } catch (_) {}

    const introDur = parsed.intro.enabled ? parsed.intro.durationSeconds : 0;
    const outroDur = parsed.outro.enabled ? parsed.outro.durationSeconds : 0;
    const totalDurationFrames = Math.ceil(
      (videoDurationSec + introDur + outroDur) * parsed.fps
    );

    console.log(`🎬 Rendering ${totalDurationFrames} frames at ${parsed.fps}fps...`);

    const bundleLoc = await getBundle();
    const composition = await selectComposition({
      serveUrl: bundleLoc,
      id: "GeniusVideo",
      inputProps: parsed,
    });

    await renderMedia({
      composition: {
        ...composition,
        durationInFrames: totalDurationFrames,
        width: parsed.width,
        height: parsed.height,
        fps: parsed.fps,
      },
      serveUrl: bundleLoc,
      codec: "h264",
      outputLocation: outputPath,
      inputProps: parsed,
      timeoutInMilliseconds: 300_000, // 5 min
      onProgress: ({ progress }) => {
        if (Math.round(progress * 100) % 10 === 0) {
          console.log(`  render ${Math.round(progress * 100)}%`);
        }
      },
    });

    console.log("✅ Render complete, sending response...");
    res.setHeader("Content-Type", "video/mp4");
    res.setHeader("Content-Disposition", 'attachment; filename="output.mp4"');
    const stream = fs.createReadStream(outputPath);
    stream.pipe(res);
    stream.on("end", () => cleanup(tmpDir));
    stream.on("error", (err) => {
      console.error("Stream error:", err);
      cleanup(tmpDir);
    });
  } catch (err: unknown) {
    cleanup(tmpDir);
    const message = err instanceof Error ? err.message : String(err);
    console.error("❌ Render error:", message);
    res.status(500).json({ error: message });
  }
});

function cleanup(dir: string) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch (_) {}
}

// Warm up the bundle on startup
app.listen(PORT, () => {
  console.log(`🚀 GENIUS Remotion Service running on port ${PORT}`);
  getBundle().catch(console.error);
});
