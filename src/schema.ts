import { z } from "zod";

export const CaptionSchema = z.object({
  text: z.string(),
  startMs: z.number(),
  endMs: z.number(),
  timestampMs: z.number().nullable().default(null),
  confidence: z.number().nullable().default(null),
});

export const GeniusVideoSchema = z.object({
  // Source video
  videoUrl: z.string().url(),

  // Output dimensions
  width: z.number().default(1080),
  height: z.number().default(1920),
  fps: z.number().default(30),

  // Subtitles
  subtitles: z
    .object({
      enabled: z.boolean().default(true),
      captions: z.array(CaptionSchema).default([]),
    })
    .default({ enabled: true, captions: [] }),

  // Intro (animated branded entry)
  intro: z
    .object({
      enabled: z.boolean().default(false),
      durationSeconds: z.number().default(3),
      brandName: z.string().default("GENIUS"),
      tagline: z.string().default(""),
      backgroundColor: z.string().default("#000000"),
      accentColor: z.string().default("#9b59b6"),
    })
    .default({ enabled: false, durationSeconds: 3, brandName: "GENIUS", tagline: "", backgroundColor: "#000000", accentColor: "#9b59b6" }),

  // Outro (CTA animated)
  outro: z
    .object({
      enabled: z.boolean().default(false),
      durationSeconds: z.number().default(3),
      cta: z.string().default("Síguenos"),
      handle: z.string().default(""),
      backgroundColor: z.string().default("#000000"),
      accentColor: z.string().default("#9b59b6"),
    })
    .default({ enabled: false, durationSeconds: 3, cta: "Síguenos", handle: "", backgroundColor: "#000000", accentColor: "#9b59b6" }),

  // Branding overlay (logo / watermark)
  branding: z
    .object({
      enabled: z.boolean().default(false),
      logoUrl: z.string().default(""),
      position: z
        .enum(["top-left", "top-right", "bottom-left", "bottom-right"])
        .default("top-right"),
      opacity: z.number().min(0).max(1).default(0.85),
      sizePx: z.number().default(80),
    })
    .default({ enabled: false, logoUrl: "", position: "top-right", opacity: 0.85, sizePx: 80 }),

  // B-roll overlay clips
  broll: z
    .object({
      enabled: z.boolean().default(false),
      clips: z
        .array(
          z.object({
            url: z.string().url(),
            startMs: z.number(),
            durationMs: z.number(),
            opacity: z.number().min(0).max(1).default(1),
          })
        )
        .default([]),
    })
    .default({ enabled: false, clips: [] }),
});

export type GeniusVideoProps = z.infer<typeof GeniusVideoSchema>;
export type Caption = z.infer<typeof CaptionSchema>;
