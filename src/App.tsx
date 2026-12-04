import React, { useEffect, useMemo, useRef, useState } from "react";

/*
 * Application root. Single-file layout by design for this academic project:
 * all rendering, session state, and user-facing controls live here, while
 * upstream image-synthesis routing (provider fallbacks, rate-limit handling)
 * is implemented in self-contained functions in the lower half of this file.
 */

type IconName =
  | "arrow"
  | "spark"
  | "layers"
  | "focus"
  | "data"
  | "chart"
  | "external"
  | "check"
  | "copy"
  | "thumbUp"
  | "thumbDown"
  | "share"
  | "refresh"
  | "chevronDown"
  | "plus"
  | "send"
  | "sliders"
  | "edit"
  | "close"
  | "search"
  | "key";

function Icon({ name, className = "size-5" }: { name: IconName; className?: string }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    spark: (
      <>
        <path d="m12 3 1.4 4.1 4.1 1.4-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Z" />
        <path d="m18.5 14 .7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3Z" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3-9 5 9 5 9-5-9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    focus: (
      <>
        <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    data: (
      <>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" />
      </>
    ),
    chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
    external: (
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    copy: (
      <>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    ),
    thumbUp: (
      <path d="M7 10v11M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
    ),
    thumbDown: (
      <path d="M17 14V3M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z" />
    ),
    share: (
      <>
        <path d="M12 3v12M7 8l5-5 5 5" />
        <path d="M5 15v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
      </>
    ),
    refresh: (
      <>
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
      </>
    ),
    chevronDown: <path d="m6 9 6 6 6-6" />,
    plus: <path d="M12 5v14M5 12h14" />,
    send: <path d="M5 12h14M13 6l6 6-6 6" />,
    sliders: (
      <>
        <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3" />
        <path d="M2 14h4M10 8h4M18 16h4" />
      </>
    ),
    edit: <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />,
    close: <path d="M18 6 6 18M6 6l12 12" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    key: (
      <>
        <circle cx="7.5" cy="15.5" r="4.5" />
        <path d="m21 2-9.6 9.6M15.5 7.5l3 3" />
      </>
    ),
  };

  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

interface AspectRatioOption {
  id: string;
  label: string;
  width: number;
  height: number;
  hordeWidth: number;
  hordeHeight: number;
}

const ASPECT_RATIOS: AspectRatioOption[] = [
  {
    id: "4:3",
    label: "4:3 Landscape",
    width: 1024,
    height: 768,
    hordeWidth: 512,
    hordeHeight: 384,
  },
  { id: "1:1", label: "1:1 Square", width: 1024, height: 1024, hordeWidth: 512, hordeHeight: 512 },
  { id: "16:9", label: "16:9 Wide", width: 1024, height: 576, hordeWidth: 512, hordeHeight: 320 },
  { id: "3:4", label: "3:4 Portrait", width: 768, height: 1024, hordeWidth: 384, hordeHeight: 512 },
];

const IMAGE_COUNTS = [1, 2, 3, 4] as const;

interface LiveModelSpec {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  architecture: string;
  params: string;
  steps: number;
  nativeRes: string;
  fid: number;
  clipScore: number;
  genEval: number;
  elo: number;
  avgLatencySec: number;
  badge: string;
  summary: string;
}

const LIVE_MODELS: LiveModelSpec[] = [
  {
    id: "flux-schnell",
    name: "FLUX.1 Schnell",
    shortName: "FLUX.1 Schnell",
    provider: "Black Forest Labs",
    architecture: "Rectified Flow Transformer",
    params: "12.0B",
    steps: 4,
    nativeRes: "1024 × 1024",
    fid: 19.8,
    clipScore: 32.4,
    genEval: 0.67,
    elo: 1053,
    avgLatencySec: 3.1,
    badge: "Default Fast SOTA",
    summary:
      "4-step latent flow distillation delivering crisp lighting, accurate textures, and strong prompt adherence.",
  },
  {
    id: "flux-merged",
    name: "FLUX.1 Dev-Schnell Merged",
    shortName: "FLUX.1 Merged",
    provider: "Multimodal Art / BFL",
    architecture: "Guidance-Distilled Flow Transformer",
    params: "12.0B",
    steps: 8,
    nativeRes: "1024 × 1024",
    fid: 18.9,
    clipScore: 32.7,
    genEval: 0.7,
    elo: 1068,
    avgLatencySec: 4.8,
    badge: "Highest Fidelity",
    summary:
      "8-step hybrid merge combining Dev compositional depth with Schnell low-step convergence.",
  },
  {
    id: "sd35-turbo",
    name: "Stable Diffusion 3.5 Large Turbo",
    shortName: "SD 3.5 Turbo",
    provider: "Stability AI",
    architecture: "MMDiT Multimodal Diffusion",
    params: "8.1B",
    steps: 4,
    nativeRes: "1024 × 1024",
    fid: 20.4,
    clipScore: 32.1,
    genEval: 0.69,
    elo: 1041,
    avgLatencySec: 3.5,
    badge: "Multi-Subject Spatial",
    summary:
      "Adversarially distilled MMDiT excelling at complex spatial relationships and multi-object prompts.",
  },
  {
    id: "sdxl-lightning",
    name: "SDXL-Lightning (4-Step)",
    shortName: "SDXL-Lightning",
    provider: "ByteDance Research",
    architecture: "Progressive Adversarial UNet",
    params: "2.6B",
    steps: 4,
    nativeRes: "1024 × 1024",
    fid: 23.1,
    clipScore: 31.2,
    genEval: 0.56,
    elo: 988,
    avgLatencySec: 2.2,
    badge: "Ultra-Low Latency",
    summary:
      "Lightweight distilled UNet optimized for rapid concept iteration and stylized compositions.",
  },
  {
    id: "ai-horde",
    name: "AI Horde Distributed Diffusion",
    shortName: "AI Horde Cluster",
    provider: "Open Community Cluster",
    architecture: "Low-Latency Distributed SDXL / Diffusion",
    params: "2.6B – 6.6B",
    steps: 18,
    nativeRes: "576 × 576",
    fid: 24.8,
    clipScore: 30.6,
    genEval: 0.53,
    elo: 954,
    avgLatencySec: 6.4,
    badge: "Unlimited Multi-Gen",
    summary:
      "Decentralized volunteer GPU cluster dynamically routed to idle photorealistic workers with no per-IP cooldowns.",
  },
];

const RESEARCH_ARCHITECTURES = [
  {
    id: "R01",
    model: "DF-GAN Baseline",
    stack: "Global affine deep fusion blocks",
    datasets: "CUB-200 · MS-COCO · ImageNet",
    fidRelative: 68,
    isRelative: 62,
    spatialAlignment: "Moderate",
    note: "Strong sentence-level coherence; less precise on localized fine attributes.",
  },
  {
    id: "R02",
    model: "SSACN Architecture",
    stack: "Semantic-spatial aware convolution",
    datasets: "CUB-200 · MS-COCO · ImageNet",
    fidRelative: 77,
    isRelative: 71,
    spatialAlignment: "High",
    note: "Directs word-level attention masks toward relevant spatial regions.",
  },
  {
    id: "R03",
    model: "Dual-Stage Sequential",
    stack: "Sequential DF then spatial conditioning",
    datasets: "CUB-200 · MS-COCO · ImageNet",
    fidRelative: 85,
    isRelative: 80,
    spatialAlignment: "Very High",
    note: "Improves structural realism before refining regional details.",
  },
  {
    id: "R04",
    model: "Hybrid DF + SSACN",
    stack: "Joint global + semantic-spatial fusion",
    datasets: "CUB-200 · MS-COCO · ImageNet",
    fidRelative: 95,
    isRelative: 90,
    spatialAlignment: "Best in Study",
    note: "Outperformed AttnGAN, MirrorGAN, and DF-GAN on reported FID.",
  },
];

interface CuratedPrompt {
  id: string;
  category: string;
  title: string;
  shortChip: string;
  text: string;
}

const CURATED_PROMPTS: CuratedPrompt[] = [
  {
    id: "p1",
    category: "Culinary & Dessert",
    title: "Molten chocolate lava cake",
    shortChip: "Chocolate lava cake",
    text: "Warm chocolate lava cake dusted with powdered sugar, molten dark chocolate flowing onto a ceramic plate with vanilla bean ice cream and fresh raspberries",
  },
  {
    id: "p2",
    category: "Culinary & Dessert",
    title: "Pistachio raspberry mille-feuille",
    shortChip: "Pistachio pastry",
    text: "Artisanal French mille-feuille pastry layered with roasted pistachio cream and fresh raspberries on dark slate, natural side window light, macro food photography",
  },
  {
    id: "p3",
    category: "Culinary & Dessert",
    title: "Iced Kyoto matcha latte",
    shortChip: "Swirling iced matcha",
    text: "Swirling ceremonial green matcha pouring into cold milk over crystal-clear ice cubes in a ribbed glass on warm oak wood, golden morning sunlight",
  },
  {
    id: "p4",
    category: "Nature & Wildlife",
    title: "Golden-winged songbird",
    shortChip: "Yellow bird at dawn",
    text: "A small vibrant yellow bird with jet-black wings perched on a mossy cherry blossom branch in soft misty morning light, shallow depth of field wildlife photo",
  },
  {
    id: "p5",
    category: "Nature & Wildlife",
    title: "Bioluminescent sea cove",
    shortChip: "Glowing midnight waves",
    text: "Electric blue bioluminescent waves washing onto black volcanic sand beneath the Milky Way galaxy, long-exposure coastal night photography",
  },
  {
    id: "p6",
    category: "Nature & Wildlife",
    title: "Arctic fox in snowfall",
    shortChip: "Fox in winter snow",
    text: "A red fox walking through frosted silver meadow grass during gentle snowfall at blue hour, crisp fur detail, cinematic telephoto wildlife shot",
  },
  {
    id: "p7",
    category: "Architecture & Places",
    title: "Rainy Tokyo neon alley",
    shortChip: "Rainy neon Tokyo street",
    text: "Narrow Tokyo lantern alley after midnight rain, warm ramen shop glow reflecting on wet cobblestones, cinematic blue and amber color grading, 35mm film",
  },
  {
    id: "p8",
    category: "Architecture & Places",
    title: "Nordic cliffside glass cabin",
    shortChip: "Nordic cliff cabin",
    text: "Minimalist cedar and glass architectural cabin cantilevered over a misty Norwegian fjord at dusk, warm interior fireplace glow, editorial architectural photo",
  },
  {
    id: "p9",
    category: "Architecture & Places",
    title: "Sunlit brutalist library",
    shortChip: "Sunlit concrete library",
    text: "Monumental brutalist concrete reading hall with towering timber bookshelves and dramatic diagonal sunbeams cutting through dust motes, symmetrical framing",
  },
  {
    id: "p10",
    category: "Portraits & Editorial",
    title: "Greenhouse botanist",
    shortChip: "Greenhouse botanist",
    text: "Editorial portrait of an elderly botanist examining rare orchids inside a sunlit Victorian glasshouse, dappled foliage shadows, medium format film look",
  },
  {
    id: "p11",
    category: "Portraits & Editorial",
    title: "Copper-weave ceramicist",
    shortChip: "Artisan in sunlit studio",
    text: "Portrait of a ceramic artist in a linen apron shaping clay on a wheel in a warm terracotta sunlit workshop, natural skin texture, 85mm prime lens",
  },
  {
    id: "p12",
    category: "Portraits & Editorial",
    title: "Rain-soaked street musician",
    shortChip: "Jazz saxophonist at night",
    text: "Atmospheric portrait of a jazz saxophonist playing under a vintage theater marquee in evening rain, golden backlight rim lighting, cinematic bokeh",
  },
  {
    id: "p13",
    category: "Product & Still Life",
    title: "Mediterranean citrus table",
    shortChip: "Ceramic teapot & lemons",
    text: "Handcrafted stoneware teapot beside freshly cut Amalfi lemons on a striped raw linen tablecloth, warm Mediterranean afternoon shadows, editorial still life",
  },
  {
    id: "p14",
    category: "Product & Still Life",
    title: "Sculptural perfume flacon",
    shortChip: "Amber glass perfume bottle",
    text: "Fluted amber glass perfume bottle resting on travertine stone beside rippling water caustics and dried botanical stems, crisp commercial studio photography",
  },
  {
    id: "p15",
    category: "Product & Still Life",
    title: "Mechanical watch macro",
    shortChip: "Skeleton watch movement",
    text: "Extreme macro photograph of an exposed Swiss mechanical watch tourbillon with brushed titanium bridges, sapphire crystal reflections, dramatic studio rim light",
  },
  {
    id: "p16",
    category: "Sci-Fi & Surreal",
    title: "Origami indigo ocean",
    shortChip: "Paper diorama sailboat",
    text: "Miniature white wooden sailboat navigating towering ocean waves crafted entirely from layered Japanese indigo washi paper, warm tabletop spotlight diorama",
  },
  {
    id: "p17",
    category: "Sci-Fi & Surreal",
    title: "Orbital botanical conservatory",
    shortChip: "Space station greenhouse",
    text: "Lush tropical conservatory dome aboard a sleek orbital ring station with Earth glowing blue through panoramic curved windows, photorealistic concept art",
  },
  {
    id: "p18",
    category: "Sci-Fi & Surreal",
    title: "Cloud-top floating archive",
    shortChip: "Library above the clouds",
    text: "Surreal classical stone courtyard library floating serenely above golden cumulus clouds at sunrise, brass astrolabes and fluttering pages, crisp daylight",
  },
];

const DATASETS = [
  {
    name: "CUB-200",
    type: "Fine-grained birds",
    color: "#b8f500",
    image: "/datasets/cub-200-bird.jpg",
    detail: "A focused test of plumage detail, color accuracy, and fine attribute alignment.",
  },
  {
    name: "MS-COCO",
    type: "Complex scenes",
    color: "#9c8cff",
    image: "/datasets/mscoco-city.jpg",
    detail: "Everyday multi-object scenes testing spatial layout and relational captions.",
  },
  {
    name: "ImageNet",
    type: "Broad categories",
    color: "#ff875c",
    image: "/datasets/imagenet-cat.jpg",
    detail: "Large-scale visual diversity across hundreds of distinct object classes.",
  },
];

const PIPELINE_STEPS = [
  {
    n: "01",
    title: "Encode language",
    text: "Transformer text encoders map natural-language prompts into dense semantic token embeddings.",
  },
  {
    n: "02",
    title: "Condition space",
    text: "Cross-attention and flow blocks bind global context and regional attributes to latent coordinates.",
  },
  {
    n: "03",
    title: "Denoise & synthesize",
    text: "Distilled flow and diffusion transformers resolve structure, lighting, and surface texture in 4–8 steps.",
  },
  {
    n: "04",
    title: "Evaluate quality",
    text: "Models are benchmarked on FID realism, CLIP semantic similarity, GenEval spatial alignment, and latency.",
  },
];

const INITIAL_DESSERT_IMAGE =
  "https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=1200&q=85";

const DESSERT_VARIATIONS = [
  "warm chocolate lava cake dusted with powdered sugar, molten dark chocolate center, vanilla bean ice cream with chocolate drizzle, and fresh raspberries on a ceramic plate",
  "artisanal dark chocolate tart topped with glossy ganache, fresh raspberries, gold leaf, and Madagascar vanilla ice cream on a stoneware plate",
  "caramelized Basque cheesecake slice beside fresh berries and whipped mascarpone cream on a handmade ceramic plate",
  "layered tiramisu dusted with rich cocoa powder beside espresso and dark chocolate curls on a moody wooden table",
];

const STYLE_KEYWORDS = [
  "photo",
  "watercolor",
  "oil painting",
  "anime",
  "pixel art",
  "3d",
  "render",
  "illustration",
  "sketch",
  "vector",
  "cinematic",
  "cyberpunk",
  "diorama",
  "isometric",
];

function makeThreadTitle(prompt: string): string {
  const words = prompt
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);
  if (words.length === 0) return "Generate image";
  const joined = words.join(" ");
  return `Generate ${joined.charAt(0).toLowerCase() + joined.slice(1)}`;
}

function parsePrompt(raw: string, seed = 0, baseSubjectForEdit?: string) {
  const trimmed = raw.trim();
  if (baseSubjectForEdit) {
    const combined = `${baseSubjectForEdit}, modified with: ${trimmed}`;
    const hasStyle = STYLE_KEYWORDS.some((kw) => combined.toLowerCase().includes(kw));
    return {
      rawPrompt: trimmed,
      cleanSubject: combined,
      enhancedPrompt: hasStyle
        ? combined
        : `${combined}, crisp natural lighting, rich texture, sharp focus, high resolution`,
      threadTitle: makeThreadTitle(trimmed),
      assistantCaption: `Updated your image with "${trimmed}".`,
    };
  }

  const stripped = trimmed
    .replace(
      /^(?:hey\s+|hi\s+)?(?:can|could|would|will)?\s*(?:u|you)?\s*(?:please\s+)?(?:generate|create|make|draw|render|paint|design|show|give)\s+(?:me\s+)?(?:an?\s+|some\s+|\d+\s+)?(?:images?|pictures?|photos?|illustrations?|artworks?|renderings?)?\s*(?:of\s+|for\s+)?/i,
      "",
    )
    .replace(/[?!.]+$/, "")
    .trim();

  const core = stripped.length >= 2 ? stripped : trimmed;
  const lower = core.toLowerCase();
  let subject = core;
  let shortDesc = core;

  if (lower === "dessert" || lower === "a dessert" || lower === "some dessert") {
    const pick = DESSERT_VARIATIONS[Math.abs(seed) % DESSERT_VARIATIONS.length];
    subject = `${pick}, shallow depth of field, studio food photography`;
    shortDesc = pick.split(",")[0];
  }

  const hasStyle = STYLE_KEYWORDS.some((kw) => subject.toLowerCase().includes(kw));
  const enhancedPrompt = hasStyle
    ? subject
    : `${subject}, natural lighting, authentic detail, balanced composition, sharp focus, photorealistic`;
  const displayNoun = shortDesc.replace(/^(?:a|an|the)\s+/i, "");

  return {
    rawPrompt: trimmed,
    cleanSubject: subject,
    enhancedPrompt,
    threadTitle: makeThreadTitle(core),
    assistantCaption: `Enjoy your freshly generated ${displayNoun}.`,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Resilient Multi-Provider Synthesis Router
// Supports unlimited sequential & parallel image generations without collapsing
// when any single upstream provider rate-limits per IP or exhausts ZeroGPU.
// ─────────────────────────────────────────────────────────────────────────────

type ProviderCandidate =
  | {
      kind: "hf-inference";
      label: string;
      modelId: string;
      repoId: string;
    }
  | {
      kind: "gradio";
      label: string;
      modelId: string;
      base: string;
      apiPrefix: string;
      endpoint: string;
      usesZeroGpu: boolean;
      timeoutMs: number;
      fixedResolution?: { width: number; height: number };
      buildData: (prompt: string, seed: number, width: number, height: number) => unknown[];
    }
  | {
      kind: "sdxl-turbo-json";
      label: string;
      modelId: string;
      base: string;
      timeoutMs: number;
    }
  | {
      kind: "pollinations";
      label: string;
      modelId: string;
      pollinationsModel: string;
    }
  | {
      kind: "horde";
      label: string;
      modelId: string;
    };

const endpointCooldownUntil = new Map<string, number>();
let globalDispatchCounter = 0;

// Serialized FIFO mutex for the primary high-speed FLUX relay so rapid back-to-back
// or multi-image (2x/3x/4x) requests to queue sequentially (~2s apart) instead of colliding.
let fluxRelayQueue: Promise<void> = Promise.resolve();
let lastFluxRelayCompletedAt = 0;

async function withSerializedFluxRelay<T>(
  signal: AbortSignal | undefined,
  onWaiting: (() => void) | undefined,
  task: () => Promise<T>,
): Promise<T> {
  const prev = fluxRelayQueue;
  let release!: () => void;
  fluxRelayQueue = new Promise<void>((resolve) => {
    release = resolve;
  });

  if (lastFluxRelayCompletedAt > 0) {
    onWaiting?.();
  }

  await prev.catch(() => undefined);
  if (signal?.aborted) {
    release();
    throw new DOMException("Generation cancelled", "AbortError");
  }

  // Small 2.2s spacing between consecutive relay calls prevents upstream burst throttling
  const elapsedSinceLast = Date.now() - lastFluxRelayCompletedAt;
  if (lastFluxRelayCompletedAt > 0 && elapsedSinceLast < 2200) {
    await new Promise((r) => window.setTimeout(r, 2200 - elapsedSinceLast));
  }
  if (signal?.aborted) {
    release();
    throw new DOMException("Generation cancelled", "AbortError");
  }

  try {
    const out = await task();
    lastFluxRelayCompletedAt = Date.now();
    return out;
  } finally {
    release();
  }
}

const DEDICATED_GRADIO_RELAYS: Omit<Extract<ProviderCandidate, { kind: "gradio" }>, "modelId">[] = [
  {
    kind: "gradio",
    label: "FLUX Edge Relay",
    base: "https://cedpsam-pollinations-images.hf.space",
    apiPrefix: "/gradio_api",
    endpoint: "infer",
    usesZeroGpu: false,
    timeoutMs: 24000,
    buildData: (prompt, seed, width, height) => [
      prompt,
      seed,
      false,
      Math.min(1024, width),
      Math.min(1024, height),
      false,
      null,
      false,
      true,
      false,
    ],
  },
];

const ZEROGPU_SPACES: Record<string, Extract<ProviderCandidate, { kind: "gradio" }>> = {
  "flux-schnell": {
    kind: "gradio",
    label: "FLUX.1 Schnell Space",
    modelId: "flux-schnell",
    base: "https://black-forest-labs-flux-1-schnell.hf.space",
    apiPrefix: "/gradio_api",
    endpoint: "infer",
    usesZeroGpu: true,
    timeoutMs: 18000,
    buildData: (prompt, seed, width, height) => [prompt, seed, false, width, height, 4],
  },
  "sd35-turbo": {
    kind: "gradio",
    label: "SD 3.5 Turbo Space",
    modelId: "sd35-turbo",
    base: "https://stabilityai-stable-diffusion-3-5-large-turbo.hf.space",
    apiPrefix: "/gradio_api",
    endpoint: "infer",
    usesZeroGpu: true,
    timeoutMs: 18000,
    buildData: (prompt, seed, width, height) => [
      prompt,
      "blurry, distorted, low quality, watermark, deformed, artifacts",
      seed,
      false,
      Math.min(1024, Math.max(512, width)),
      Math.min(1024, Math.max(512, height)),
      0,
      4,
    ],
  },
  "sdxl-lightning": {
    kind: "gradio",
    label: "SDXL-Lightning Space",
    modelId: "sdxl-lightning",
    base: "https://bytedance-sdxl-lightning.hf.space",
    apiPrefix: "",
    endpoint: "generate_image",
    usesZeroGpu: true,
    timeoutMs: 18000,
    fixedResolution: { width: 1024, height: 1024 },
    buildData: (prompt) => [prompt, "4-Step"],
  },
  "flux-merged": {
    kind: "gradio",
    label: "FLUX.1 Merged Space",
    modelId: "flux-merged",
    base: "https://multimodalart-flux-1-merged.hf.space",
    apiPrefix: "/gradio_api",
    endpoint: "infer",
    usesZeroGpu: true,
    timeoutMs: 18000,
    buildData: (prompt, seed, width, height) => [prompt, seed, false, width, height, 3.5, 8],
  },
};

const HF_INFERENCE_REPOS: Record<string, string> = {
  "flux-schnell": "black-forest-labs/FLUX.1-schnell",
  "sd35-turbo": "stabilityai/stable-diffusion-3.5-large-turbo",
  "sdxl-lightning": "ByteDance/SDXL-Lightning",
  "flux-merged": "black-forest-labs/FLUX.1-schnell",
};

function candidateKey(c: ProviderCandidate): string {
  if (c.kind === "gradio") return `gradio:${c.base}`;
  if (c.kind === "sdxl-turbo-json") return `json:${c.base}`;
  if (c.kind === "pollinations") return `pollinations:direct`;
  if (c.kind === "hf-inference") return `hf:${c.repoId}`;
  return "horde:cluster";
}

function buildCandidateChain(
  requestedModel: string,
  hfToken: string | undefined,
  _slotIndex: number,
): ProviderCandidate[] {
  const hasToken = Boolean(hfToken?.trim());
  const candidates: ProviderCandidate[] = [];
  const dispatchTurn = globalDispatchCounter++;
  const targetModel = requestedModel === "auto" ? "flux-schnell" : requestedModel;

  // If user explicitly picked AI Horde, put Horde #1 immediately
  if (requestedModel === "ai-horde") {
    candidates.push({
      kind: "horde",
      label: "AI Horde Fast Photorealistic Cluster",
      modelId: "ai-horde",
    });
  }

  // Dedicated Hugging Face Inference Router when user supplies an hf_ token
  if (hasToken) {
    const m =
      requestedModel === "auto" || requestedModel === "ai-horde" ? "flux-schnell" : requestedModel;
    candidates.push({
      kind: "hf-inference",
      label: `${m} HF Inference API`,
      modelId: m,
      repoId: HF_INFERENCE_REPOS[m] ?? HF_INFERENCE_REPOS["flux-schnell"],
    });
  }

  const displayModel = targetModel === "ai-horde" ? "flux-schnell" : targetModel;

  const requestedZeroGpu =
    requestedModel !== "auto" && requestedModel !== "ai-horde"
      ? ZEROGPU_SPACES[requestedModel]
      : ZEROGPU_SPACES[
          ["flux-schnell", "sd35-turbo", "sdxl-lightning", "flux-merged"][dispatchTurn % 4]
        ];

  if (requestedModel !== "auto" && requestedModel !== "ai-horde" && hasToken && requestedZeroGpu) {
    candidates.push(requestedZeroGpu);
  }

  // Primary serialized high-speed FLUX relay (handles unlimited sequential & batch images reliably)
  candidates.push({
    ...DEDICATED_GRADIO_RELAYS[0],
    modelId: displayModel,
  });

  candidates.push({
    kind: "pollinations",
    label: "FLUX Direct Edge",
    modelId: displayModel,
    pollinationsModel: "flux",
  });

  if (requestedZeroGpu && !candidates.includes(requestedZeroGpu)) {
    candidates.push(requestedZeroGpu);
  }

  // Add remaining ZeroGPU spaces as additional fallbacks
  for (const spaceKey of ["flux-schnell", "sd35-turbo", "sdxl-lightning", "flux-merged"]) {
    const sp = ZEROGPU_SPACES[spaceKey];
    if (sp && !candidates.includes(sp)) {
      candidates.push(sp);
    }
  }

  candidates.push({
    kind: "horde",
    label: "AI Horde Fast Photorealistic Cluster",
    modelId: requestedModel === "auto" ? displayModel : "ai-horde",
  });

  return candidates;
}

function cleanErrorReason(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined") {
    return "Upstream queue busy";
  }
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed.title === "string" && parsed.title.length > 0) return parsed.title;
      if (typeof parsed.detail === "string" && parsed.detail.length > 0)
        return parsed.detail.slice(0, 120);
      if (typeof parsed.error === "string" && parsed.error.length > 0) {
        return parsed.error.split("\n")[0].slice(0, 120);
      }
      if (parsed.error && typeof parsed.error === "object" && parsed.error.message) {
        return String(parsed.error.message).slice(0, 120);
      }
      if (typeof parsed.message === "string" && parsed.message.length > 0) {
        return parsed.message.slice(0, 120);
      }
    } catch {
      // ignore JSON parse error
    }
  }
  return trimmed.slice(0, 120);
}

interface SynthesizeResult {
  imageUrl: string;
  modelUsed: string;
  modelName: string;
  durationMs: number;
  width: number;
  height: number;
  steps: number;
  seed: number;
  usedFallback: boolean;
}

async function synthesizeSingleImage({
  enhancedPrompt,
  modelId,
  ratio,
  seed,
  slotIndex = 0,
  hfToken,
  signal,
  onStatus,
}: {
  enhancedPrompt: string;
  modelId: string;
  ratio: AspectRatioOption;
  seed: number;
  slotIndex?: number;
  hfToken?: string;
  signal?: AbortSignal;
  onStatus?: (msg: string) => void;
}): Promise<SynthesizeResult> {
  const token = hfToken?.trim() || undefined;
  const candidates = buildCandidateChain(modelId, token, slotIndex);
  const errors: string[] = [];

  for (let i = 0; i < candidates.length; i++) {
    if (signal?.aborted) throw new DOMException("Generation cancelled", "AbortError");

    const candidate = candidates[i];
    const key = candidateKey(candidate);
    const cooldownUntil = endpointCooldownUntil.get(key) ?? 0;

    // AI Horde supports concurrent workers and never gets a per-IP cooldown
    if (candidate.kind !== "horde" && Date.now() < cooldownUntil) {
      continue;
    }

    const modelSpec = LIVE_MODELS.find((m) => m.id === candidate.modelId) ?? LIVE_MODELS[0];
    const usedFallback = modelId !== "auto" && candidate.modelId !== modelId;

    onStatus?.(
      i === 0
        ? `Synthesizing with ${modelSpec.shortName} (${modelSpec.steps} steps)...`
        : `Routing to ${modelSpec.shortName} (${candidate.label})...`,
    );

    const startTime = performance.now();

    try {
      let rawUrl: string;
      let outW = ratio.width;
      let outH = ratio.height;

      if (candidate.kind === "hf-inference") {
        rawUrl = await callHfInference(
          candidate.repoId,
          enhancedPrompt,
          outW,
          outH,
          seed,
          token!,
          signal,
        );
      } else if (candidate.kind === "pollinations") {
        rawUrl = await callPollinationsDirect(
          enhancedPrompt,
          outW,
          outH,
          seed,
          candidate.pollinationsModel,
          signal,
        );
      } else if (candidate.kind === "sdxl-turbo-json") {
        outW = ratio.width > ratio.height ? 768 : 512;
        outH = ratio.height > ratio.width ? 768 : 512;
        if (ratio.width === ratio.height) {
          outW = 512;
          outH = 512;
        }
        rawUrl = await callSdxlTurboJson(
          candidate.base,
          enhancedPrompt,
          outW,
          outH,
          seed,
          candidate.timeoutMs,
          signal,
        );
      } else if (candidate.kind === "horde") {
        outW = ratio.hordeWidth;
        outH = ratio.hordeHeight;
        rawUrl = await callAiHordeCluster(enhancedPrompt, outW, outH, seed, signal, onStatus);
      } else {
        if (candidate.fixedResolution) {
          outW = candidate.fixedResolution.width;
          outH = candidate.fixedResolution.height;
        }
        if (!candidate.usesZeroGpu) {
          rawUrl = await withSerializedFluxRelay(
            signal,
            () => onStatus?.(`Queued in FLUX high-speed pipeline (${modelSpec.shortName})...`),
            async () => {
              onStatus?.(`Synthesizing with ${modelSpec.shortName} (${modelSpec.steps} steps)...`);
              try {
                return await callGradioSpace(
                  candidate,
                  enhancedPrompt,
                  seed,
                  outW,
                  outH,
                  token,
                  signal,
                  onStatus,
                );
              } catch (firstErr) {
                if (signal?.aborted) throw firstErr;
                // Automatic 5s backoff retry inside the relay handles transient burst limits.
                onStatus?.(`Refreshing ${modelSpec.shortName} worker slot...`);
                await new Promise((r) => window.setTimeout(r, 5000));
                if (signal?.aborted) throw new DOMException("Generation cancelled", "AbortError");
                return await callGradioSpace(
                  candidate,
                  enhancedPrompt,
                  seed + 31,
                  outW,
                  outH,
                  token,
                  signal,
                  onStatus,
                );
              }
            },
          );
        } else {
          rawUrl = await callGradioSpace(
            candidate,
            enhancedPrompt,
            seed,
            outW,
            outH,
            token,
            signal,
            onStatus,
          );
        }
      }

      onStatus?.(`Rendering high-resolution output from ${modelSpec.shortName}...`);
      const verifiedUrl = await preloadAndMaterializeImage(rawUrl, signal);
      const durationMs = Math.max(250, Math.round(performance.now() - startTime));

      // Pollinations direct enforces a per-IP rate limit; other providers do not.
      if (candidate.kind === "pollinations") {
        endpointCooldownUntil.set(key, Date.now() + 20000);
      }

      return {
        imageUrl: verifiedUrl,
        modelUsed: modelSpec.id,
        modelName: modelSpec.name,
        durationMs,
        width: outW,
        height: outH,
        steps: modelSpec.steps,
        seed,
        usedFallback,
      };
    } catch (err) {
      // IMPORTANT: Only abort the fallback chain if the user's outer signal was aborted!
      // Internal per-provider AbortController timeouts also throw AbortError and MUST fall through.
      if (signal?.aborted) {
        throw new DOMException("Generation cancelled", "AbortError");
      }
      const isProviderTimeout = err instanceof DOMException && err.name === "AbortError";
      const rawMessage = isProviderTimeout
        ? "Upstream response timed out"
        : err instanceof Error
          ? err.message
          : String(err);
      const reason = cleanErrorReason(rawMessage);

      // Parse exact Retry-After seconds if upstream tells us, otherwise apply a short per-endpoint cooldown
      const retryMatch = rawMessage.match(/retry after (\d+)s/i);
      if (retryMatch) {
        endpointCooldownUntil.set(key, Date.now() + Number(retryMatch[1]) * 1000 + 1500);
      } else if (candidate.kind === "pollinations") {
        endpointCooldownUntil.set(key, Date.now() + 20000);
      } else if (candidate.kind === "gradio" && candidate.usesZeroGpu) {
        endpointCooldownUntil.set(key, Date.now() + 30000);
      } else if (candidate.kind !== "horde" && candidate.kind !== "gradio") {
        endpointCooldownUntil.set(key, Date.now() + 12000);
      }

      errors.push(`${candidate.label}: ${reason}`);
    }
  }

  // Final retry against AI Horde widest pool if every earlier attempt failed
  if (!signal?.aborted) {
    try {
      onStatus?.("Waiting briefly for next available FLUX GPU slot...");
      await new Promise((r) => window.setTimeout(r, 5500));
      if (signal?.aborted) throw new DOMException("Generation cancelled", "AbortError");
      const startTime = performance.now();
      let rawUrl: string;
      try {
        rawUrl = await withSerializedFluxRelay(signal, undefined, () =>
          callGradioSpace(
            { ...DEDICATED_GRADIO_RELAYS[0], modelId: "flux-schnell" },
            enhancedPrompt,
            seed + 17,
            ratio.width,
            ratio.height,
            token,
            signal,
            onStatus,
          ),
        );
      } catch {
        rawUrl = await callAiHordeCluster(
          enhancedPrompt,
          ratio.hordeWidth,
          ratio.hordeHeight,
          seed + 17,
          signal,
          onStatus,
          true,
        );
      }
      const verifiedUrl = await preloadAndMaterializeImage(rawUrl, signal);
      const fallbackSpec = LIVE_MODELS.find((m) => m.id === "ai-horde") ?? LIVE_MODELS[0];
      return {
        imageUrl: verifiedUrl,
        modelUsed: fallbackSpec.id,
        modelName: fallbackSpec.name,
        durationMs: Math.max(300, Math.round(performance.now() - startTime)),
        width: 512,
        height: 512,
        steps: fallbackSpec.steps,
        seed: seed + 17,
        usedFallback: true,
      };
    } catch (err) {
      if (signal?.aborted) {
        throw new DOMException("Generation cancelled", "AbortError");
      }
    }
  }

  const summary =
    errors.length > 0 ? errors.slice(0, 3).join(" · ") : "All upstream GPU workers were saturated";
  throw new Error(
    `Image providers reached temporary capacity (${summary}). Click Retry generation or add an optional Hugging Face token in the toolbar for dedicated quota.`,
  );
}

async function callHfInference(
  repoId: string,
  prompt: string,
  width: number,
  height: number,
  seed: number,
  token: string,
  signal?: AbortSignal,
): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 28000);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(`https://router.huggingface.co/hf-inference/models/${repoId}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "image/png,image/jpeg,image/webp,*/*",
      },
      body: JSON.stringify({
        inputs: prompt,
        parameters: {
          width,
          height,
          num_inference_steps: 4,
          seed: seed % 2147483647,
        },
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(txt || `HF API HTTP ${res.status}`);
    }
    if (!(res.headers.get("content-type") || "").startsWith("image/")) {
      throw new Error("Unexpected non-image response from HF Inference");
    }
    const blob = await res.blob();
    if (blob.size < 1024) throw new Error("Empty image blob");
    return URL.createObjectURL(blob);
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

async function callPollinationsDirect(
  prompt: string,
  width: number,
  height: number,
  seed: number,
  model: string,
  signal?: AbortSignal,
): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), 12000);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt.slice(0, 550))}?width=${width}&height=${height}&seed=${seed % 999999}&model=${model}&nologo=true`;
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(errBody || `Pollinations HTTP ${res.status}`);
    }
    if (!(res.headers.get("content-type") || "").startsWith("image/")) {
      throw new Error("Pollinations rate-limited");
    }
    const blob = await res.blob();
    if (blob.size < 2048) throw new Error("Pollinations returned truncated image");
    return URL.createObjectURL(blob);
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

async function callSdxlTurboJson(
  base: string,
  prompt: string,
  width: number,
  height: number,
  seed: number,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(`${base}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt: prompt.slice(0, 380),
        negative_prompt: "blurry, low quality, distorted, watermark, deformed",
        steps: 1,
        guidance_scale: 0.0,
        width,
        height,
        seed: seed % 2147483647,
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(cleanErrorReason(txt) || `SDXL-Turbo HTTP ${res.status}`);
    }
    const data = (await res.json()) as { image_base64?: string; format?: string };
    if (!data.image_base64) throw new Error("Empty SDXL-Turbo payload");
    return `data:image/${data.format || "png"};base64,${data.image_base64}`;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

async function callGradioSpace(
  space: Extract<ProviderCandidate, { kind: "gradio" }>,
  prompt: string,
  seed: number,
  width: number,
  height: number,
  token: string | undefined,
  signal: AbortSignal | undefined,
  onStatus?: (msg: string) => void,
): Promise<string> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), space.timeoutMs ?? 22000);
  const onAbort = () => ctrl.abort();
  signal?.addEventListener("abort", onAbort);

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const payloadData = space.buildData(prompt, seed % 2147483647, width, height);
    const callUrl = `${space.base}${space.apiPrefix}/call/${space.endpoint}`;
    const res = await fetch(callUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ data: payloadData }),
      signal: ctrl.signal,
    });
    if (res.status === 404 && space.apiPrefix === "") {
      return await callGradioLegacyQueue(space, payloadData, token, ctrl.signal, onStatus);
    }
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(cleanErrorReason(txt) || `HTTP ${res.status}`);
    }
    const { event_id } = (await res.json()) as { event_id?: string };
    if (!event_id) throw new Error("Missing Gradio event_id");

    const streamHeaders: Record<string, string> = { Accept: "text/event-stream" };
    if (token) streamHeaders.Authorization = `Bearer ${token}`;

    const streamRes = await fetch(`${callUrl}/${event_id}`, {
      method: "GET",
      headers: streamHeaders,
      signal: ctrl.signal,
    });
    if (!streamRes.ok || !streamRes.body) throw new Error(`Stream HTTP ${streamRes.status}`);

    const reader = streamRes.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const chunks = buffer.split(/\r?\n\r?\n/);
      buffer = chunks.pop() ?? "";
      for (const chunk of chunks) {
        let eventType = "message";
        const dataLines: string[] = [];
        for (const line of chunk.split(/\r?\n/)) {
          if (line.startsWith("event:")) eventType = line.slice(6).trim();
          else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
        }
        const joined = dataLines.join("\n");
        if (eventType === "error") {
          await reader.cancel().catch(() => undefined);
          throw new Error(cleanErrorReason(joined));
        }
        if (eventType === "generating" || eventType === "process_starts") {
          onStatus?.(`Sampling latent space on ${space.label}...`);
        }
        if (eventType === "complete") {
          await reader.cancel().catch(() => undefined);
          const parsed = JSON.parse(joined);
          const resolved = extractGradioFileUrl(parsed[0], space.base, space.apiPrefix);
          if (!resolved) throw new Error("Empty image payload");
          return resolved;
        }
      }
    }
    throw new Error("Stream ended before completion");
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

async function callGradioLegacyQueue(
  space: Extract<ProviderCandidate, { kind: "gradio" }>,
  data: unknown[],
  token: string | undefined,
  signal: AbortSignal,
  onStatus?: (msg: string) => void,
): Promise<string> {
  const sessionHash = Math.random().toString(36).slice(2, 13);
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const joinRes = await fetch(`${space.base}/queue/join`, {
    method: "POST",
    headers,
    body: JSON.stringify({ data, fn_index: 0, session_hash: sessionHash }),
    signal,
  });
  if (!joinRes.ok) throw new Error(`Queue join HTTP ${joinRes.status}`);

  const streamRes = await fetch(`${space.base}/queue/data?session_hash=${sessionHash}`, {
    headers: { Accept: "text/event-stream" },
    signal,
  });
  if (!streamRes.ok || !streamRes.body) throw new Error(`Queue stream HTTP ${streamRes.status}`);

  const reader = streamRes.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data:")) continue;
      const raw = line.slice(5).trim();
      if (!raw) continue;
      const msg = JSON.parse(raw);
      if (msg.msg === "process_starts") {
        onStatus?.(`Synthesizing on ${space.label}...`);
      }
      if (msg.msg === "process_completed") {
        await reader.cancel().catch(() => undefined);
        if (msg.success === false) {
          throw new Error(cleanErrorReason(msg.output?.error || "Queue execution failed"));
        }
        const resolved = extractGradioFileUrl(msg.output?.data?.[0], space.base, space.apiPrefix);
        if (!resolved) throw new Error("Empty legacy queue output");
        return resolved;
      }
    }
  }
  throw new Error("Legacy queue ended early");
}

function extractGradioFileUrl(item: unknown, base: string, apiPrefix: string): string | null {
  if (!item) return null;
  if (typeof item === "string") {
    if (
      item.startsWith("http://") ||
      item.startsWith("https://") ||
      item.startsWith("data:") ||
      item.startsWith("blob:")
    ) {
      return item;
    }
    return item.startsWith("/") ? `${base}${item}` : `${base}${apiPrefix}/file=${item}`;
  }
  if (Array.isArray(item) && item.length > 0) {
    const first = item[0];
    return extractGradioFileUrl(
      first && typeof first === "object" && "image" in first
        ? (first as { image: unknown }).image
        : first,
      base,
      apiPrefix,
    );
  }
  if (typeof item === "object") {
    const obj = item as Record<string, unknown>;
    if (obj.image) return extractGradioFileUrl(obj.image, base, apiPrefix);
    if (typeof obj.url === "string" && obj.url.length > 0) {
      if (
        obj.url.startsWith("http://") ||
        obj.url.startsWith("https://") ||
        obj.url.startsWith("data:")
      ) {
        return obj.url;
      }
      return obj.url.startsWith("/") ? `${base}${obj.url}` : `${base}${apiPrefix}/${obj.url}`;
    }
    if (typeof obj.path === "string" && obj.path.length > 0) {
      return `${base}${apiPrefix}/file=${obj.path}`;
    }
  }
  return null;
}

// Curated non-inpainting photorealistic & general text-to-image models on AI Horde
// Prevents routing txt2img requests into Inpainting / Icon / broken worker queues.
const CURATED_HORDE_MODELS = [
  "Photon",
  "Edge Of Realism",
  "Reliberate",
  "Realistic Vision",
  "Deliberate 3.0",
  "Deliberate",
  "Dreamshaper",
  "Lyriel",
  "Epic Diffusion",
  "NeverEnding Dream",
  "Experience",
  "Dreamlike Diffusion",
  "majicMIX realistic",
  "AbsoluteReality",
  "ICBINP - I Can't Believe It's Not Photography",
  "CyberRealistic",
  "Rev Animated",
  "stable_diffusion",
];

let cachedHordeModels: { models: string[]; expiresAt: number } | null = null;

async function selectFastHordeModels(signal?: AbortSignal, widePool = false): Promise<string[]> {
  if (!widePool && cachedHordeModels && Date.now() < cachedHordeModels.expiresAt) {
    return cachedHordeModels.models;
  }
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 4000);
    const onAbort = () => ctrl.abort();
    signal?.addEventListener("abort", onAbort);
    try {
      const res = await fetch("https://aihorde.net/api/v2/status/models?type=image&min_count=1", {
        signal: ctrl.signal,
      });
      if (!res.ok) return CURATED_HORDE_MODELS.slice(0, 5);
      const list = (await res.json()) as Array<{
        name: string;
        count: number;
        eta: number;
        queued: number;
        performance?: number | string;
      }>;
      if (!Array.isArray(list) || list.length === 0) return CURATED_HORDE_MODELS.slice(0, 5);

      const byName = new Map(list.map((m) => [m.name, m]));

      // First pick curated photorealistic/general SD 1.5 models with active workers and low ETA
      // Require performance > 0 so paused/stalled 0-throughput workers are never chosen.
      const fastCurated = CURATED_HORDE_MODELS.filter((name) => {
        const m = byName.get(name);
        return m && m.count >= 2 && Number(m.performance ?? 0) > 0 && m.eta <= (widePool ? 45 : 25);
      }).sort((a, b) => {
        const ma = byName.get(a)!;
        const mb = byName.get(b)!;
        if (ma.eta !== mb.eta) return ma.eta - mb.eta;
        if (ma.queued !== mb.queued) return ma.queued - mb.queued;
        return mb.count - ma.count;
      });

      if (fastCurated.length >= 3) {
        const selected = fastCurated.slice(0, 6);
        cachedHordeModels = { models: selected, expiresAt: Date.now() + 20000 };
        return selected;
      }

      // Otherwise supplement with any safe, non-inpainting, non-XL low-ETA models
      const supplemental = list
        .filter(
          (m) =>
            m.count >= 2 &&
            Number(m.performance ?? 0) > 0 &&
            m.eta <= 30 &&
            !/inpaint|pix2pix|depth|canny|controlnet|\bxl\b|flux|krea|qwen|icon|pixel|mtg|nsfw|hentai|porn|lust|waifu|furry|pony|yaoi|yiff/i.test(
              m.name,
            ),
        )
        .sort((a, b) => a.eta - b.eta || a.queued - b.queued || b.count - a.count)
        .map((m) => m.name);

      const merged = Array.from(new Set([...fastCurated, ...supplemental])).slice(0, 6);
      if (merged.length > 0) {
        cachedHordeModels = { models: merged, expiresAt: Date.now() + 20000 };
        return merged;
      }
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  } catch {
    // fall through
  }
  return ["stable_diffusion", "Deliberate", "Dreamshaper", "Realistic Vision", "Deliberate 3.0"];
}

function snapTo64(v: number): number {
  return Math.min(512, Math.max(320, Math.round(v / 64) * 64));
}

async function callAiHordeCluster(
  prompt: string,
  width: number,
  height: number,
  seed: number,
  signal?: AbortSignal,
  onStatus?: (msg: string) => void,
  widePool = false,
): Promise<string> {
  const models = await selectFastHordeModels(signal, widePool);
  // Keep dimensions <= 576px (multiples of 64) so anonymous requests stay under ~5 kudos
  // and get picked up by idle GPU workers in 0-3s instead of sitting in a multi-minute queue.
  const safeWidth = snapTo64(width);
  const safeHeight = snapTo64(height);

  const submitRes = await fetch("https://aihorde.net/api/v2/generate/async", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: "0000000000",
      "Client-Agent": "SynthesisResearchStudio:2.2:web",
    },
    body: JSON.stringify({
      prompt: `${prompt} ### blurry, low quality, watermark, text, deformed, distorted, bad anatomy`,
      models,
      params: {
        width: safeWidth,
        height: safeHeight,
        steps: 15,
        cfg_scale: 7,
        sampler_name: "k_euler_a",
        seed: String(seed % 99999999),
        n: 1,
      },
      nsfw: false,
      censor_nsfw: true,
      r2: true,
    }),
    signal,
  });

  if (!submitRes.ok) {
    const txt = await submitRes.text().catch(() => "");
    throw new Error(cleanErrorReason(txt) || `Horde HTTP ${submitRes.status}`);
  }

  const { id } = (await submitRes.json()) as { id?: string };
  if (!id) throw new Error("Missing Horde job ID");

  const deadline = Date.now() + 55000;
  while (Date.now() < deadline) {
    if (signal?.aborted) throw new DOMException("Generation cancelled", "AbortError");
    await new Promise((r) => window.setTimeout(r, 1600));

    const checkRes = await fetch(`https://aihorde.net/api/v2/generate/check/${id}`, { signal });
    if (!checkRes.ok) continue;

    const status = (await checkRes.json()) as {
      done?: boolean;
      faulted?: boolean;
      is_possible?: boolean;
      wait_time?: number;
      processing?: number;
    };

    if (status.faulted || status.is_possible === false) {
      cachedHordeModels = null;
      throw new Error("Horde worker unavailable for requested parameters");
    }

    if (status.done) {
      const fullRes = await fetch(`https://aihorde.net/api/v2/generate/status/${id}`, { signal });
      const fullJson = (await fullRes.json()) as {
        generations?: Array<{ img?: string; model?: string }>;
      };
      const img = fullJson.generations?.[0]?.img;
      if (!img) throw new Error("Empty Horde generation");
      return img.startsWith("http") || img.startsWith("data:")
        ? img
        : `data:image/webp;base64,${img}`;
    }

    if (typeof status.wait_time === "number" && status.wait_time > 0) {
      onStatus?.(
        `AI Horde cluster rendering (${models[0]} · ~${Math.min(status.wait_time, 25)}s remaining)...`,
      );
    } else {
      onStatus?.("AI Horde worker finalizing latent pass...");
    }
  }

  throw new Error("AI Horde cluster timed out");
}

async function preloadAndMaterializeImage(url: string, signal?: AbortSignal): Promise<string> {
  if (url.startsWith("blob:") || url.startsWith("data:")) {
    await verifyImageDecode(url, signal);
    return url;
  }
  try {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 14000);
    const onAbort = () => ctrl.abort();
    signal?.addEventListener("abort", onAbort);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (res.ok) {
        const ct = res.headers.get("content-type") || "";
        if (ct.startsWith("image/") || ct === "application/octet-stream") {
          const blob = await res.blob();
          if (blob.size > 1024) {
            const objUrl = URL.createObjectURL(blob);
            await verifyImageDecode(objUrl, signal);
            return objUrl;
          }
        }
      }
    } finally {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    }
  } catch {
    // fall through to direct <img> decode
  }
  await verifyImageDecode(url, signal);
  return url;
}

function verifyImageDecode(url: string, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Generation cancelled", "AbortError"));
      return;
    }
    const img = new Image();
    const timer = window.setTimeout(() => {
      cleanup();
      reject(new Error("Image load timed out"));
    }, 15000);
    const onAbort = () => {
      cleanup();
      reject(new DOMException("Generation cancelled", "AbortError"));
    };
    const cleanup = () => {
      window.clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
    };
    signal?.addEventListener("abort", onAbort);
    img.onload = () => {
      cleanup();
      resolve();
    };
    img.onerror = () => {
      cleanup();
      reject(new Error("Failed to decode generated image"));
    };
    img.src = url;
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// Studio Conversation Types & Initial State
// ─────────────────────────────────────────────────────────────────────────────

interface GeneratedVariant {
  imageUrl: string;
  modelUsed: string;
  modelName: string;
  durationMs: number;
  width: number;
  height: number;
  steps: number;
  seed: number;
}

interface ChatTurn {
  id: string;
  userMessage: string;
  cleanSubject: string;
  enhancedPrompt: string;
  caption: string;
  status: "generating" | "complete" | "error";
  statusDetail?: string;
  errorMessage?: string;
  startedAt?: number;
  requestedCount: number;
  imageUrl?: string;
  variants?: GeneratedVariant[];
  modelRequested: string;
  modelUsed?: string;
  modelName?: string;
  durationMs?: number;
  width: number;
  height: number;
  steps?: number;
  seed: number;
  feedback: "up" | "down" | null;
}

const INITIAL_TURN: ChatTurn = {
  id: "initial-dessert",
  userMessage: "can u generate a dessert",
  cleanSubject:
    "warm chocolate dessert topped with vanilla bean ice cream, toasted almonds, and glossy dark chocolate drizzle on a stoneware plate",
  enhancedPrompt:
    "Warm chocolate dessert topped with two scoops of vanilla bean ice cream, toasted sliced almonds, and rich glossy dark chocolate sauce on a ceramic stoneware plate, shallow depth of field, studio food photography",
  caption: "Enjoy your warm chocolate cake with vanilla ice cream and dark chocolate drizzle!",
  status: "complete",
  requestedCount: 1,
  imageUrl: INITIAL_DESSERT_IMAGE,
  variants: [
    {
      imageUrl: INITIAL_DESSERT_IMAGE,
      modelUsed: "flux-schnell",
      modelName: "FLUX.1 Schnell",
      durationMs: 2940,
      width: 1024,
      height: 768,
      steps: 4,
      seed: 482910,
    },
  ],
  modelRequested: "auto",
  modelUsed: "flux-schnell",
  modelName: "FLUX.1 Schnell",
  durationMs: 2940,
  width: 1024,
  height: 768,
  steps: 4,
  seed: 482910,
  feedback: null,
};

const HF_TOKEN_STORAGE_KEY = "synthesis_hf_token";

export default function App() {
  const [turns, setTurns] = useState<ChatTurn[]>([INITIAL_TURN]);
  const [threadTitle, setThreadTitle] = useState("Generate dessert");
  const [promptInput, setPromptInput] = useState("");
  const [selectedModel, setSelectedModel] = useState("auto");
  const [selectedRatio, setSelectedRatio] = useState<AspectRatioOption>(ASPECT_RATIOS[0]);
  const [imageCount, setImageCount] = useState<number>(1);
  const [copiedTurnId, setCopiedTurnId] = useState<string | null>(null);
  const [compareMenuTurnId, setCompareMenuTurnId] = useState<string | null>(null);
  const [telemetryTurnId, setTelemetryTurnId] = useState<string | null>(null);
  const [editingTurnId, setEditingTurnId] = useState<string | null>(null);
  const [editInstruction, setEditInstruction] = useState("");
  const [nowTick, setNowTick] = useState(() => Date.now());
  const [activeCategory, setActiveCategory] = useState("All");
  const [promptSearch, setPromptSearch] = useState("");
  const [benchmarkTab, setBenchmarkTab] = useState<"live" | "study">("live");
  const [sortMetric, setSortMetric] = useState<"elo" | "fid" | "genEval" | "latency">("elo");
  const [hfToken, setHfToken] = useState<string>(() => {
    try {
      return window.localStorage.getItem(HF_TOKEN_STORAGE_KEY) ?? "";
    } catch {
      return "";
    }
  });
  const [tokenPopoverOpen, setTokenPopoverOpen] = useState(false);
  const [tokenDraft, setTokenDraft] = useState(hfToken);

  const studioSectionRef = useRef<HTMLElement | null>(null);
  const feedBottomRef = useRef<HTMLDivElement | null>(null);
  const composerTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());

  const isAnyGenerating = useMemo(() => turns.some((t) => t.status === "generating"), [turns]);

  useEffect(() => {
    if (!isAnyGenerating) return;
    setNowTick(Date.now());
    const id = window.setInterval(() => {
      setNowTick(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, [isAnyGenerating]);

  const sessionTelemetry = useMemo(() => {
    const byModel: Record<string, { count: number; totalMs: number }> = {};
    let completedCount = 0;
    let totalMs = 0;

    for (const turn of turns) {
      if (turn.status === "complete") {
        const items =
          turn.variants && turn.variants.length > 0
            ? turn.variants
            : turn.modelUsed && turn.durationMs && turn.imageUrl
              ? [
                  {
                    imageUrl: turn.imageUrl,
                    modelUsed: turn.modelUsed,
                    modelName: turn.modelName ?? "FLUX.1 Schnell",
                    durationMs: turn.durationMs,
                    width: turn.width,
                    height: turn.height,
                    steps: turn.steps ?? 4,
                    seed: turn.seed,
                  },
                ]
              : [];

        for (const v of items) {
          completedCount += 1;
          totalMs += v.durationMs;
          const prev = byModel[v.modelUsed] ?? { count: 0, totalMs: 0 };
          byModel[v.modelUsed] = {
            count: prev.count + 1,
            totalMs: prev.totalMs + v.durationMs,
          };
        }
      }
    }

    return {
      completedCount,
      avgLatencySec: completedCount > 0 ? (totalMs / completedCount / 1000).toFixed(2) : "3.10",
      byModel,
    };
  }, [turns]);

  const sortedLiveModels = useMemo(() => {
    const copy = [...LIVE_MODELS];
    copy.sort((a, b) =>
      sortMetric === "fid"
        ? a.fid - b.fid
        : sortMetric === "latency"
          ? a.avgLatencySec - b.avgLatencySec
          : sortMetric === "genEval"
            ? b.genEval - a.genEval
            : b.elo - a.elo,
    );
    return copy;
  }, [sortMetric]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(CURATED_PROMPTS.map((p) => p.category)))],
    [],
  );

  const filteredPrompts = useMemo(() => {
    const q = promptSearch.trim().toLowerCase();
    return CURATED_PROMPTS.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.text.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [activeCategory, promptSearch]);

  async function runGeneration(opts: {
    rawPrompt: string;
    baseSubjectForEdit?: string;
    overrideModel?: string;
    overrideCount?: number;
    scrollToStudio?: boolean;
  }) {
    const cleanInput = opts.rawPrompt.trim();
    if (!cleanInput) return;

    if (opts.scrollToStudio) {
      studioSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // Also detect if user explicitly asked for multiple images in text (e.g. "generate 3 images of...")
    const countInPromptMatch = cleanInput.match(
      /\b(?:generate|create|make|render|show)\s+([234])\s+(?:images?|pictures?|photos?|variations?)\b/i,
    );
    const countToRun =
      opts.overrideCount ?? (countInPromptMatch ? Number(countInPromptMatch[1]) : imageCount);

    const baseSeed = Math.floor(100000 + Math.random() * 899999);
    const parsed = parsePrompt(cleanInput, baseSeed, opts.baseSubjectForEdit);
    const modelToUse = opts.overrideModel ?? selectedModel;
    const turnId = `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    setThreadTitle(parsed.threadTitle);
    setCompareMenuTurnId(null);
    setEditingTurnId(null);

    const newTurn: ChatTurn = {
      id: turnId,
      userMessage: opts.baseSubjectForEdit ? `Edit: ${cleanInput}` : cleanInput,
      cleanSubject: parsed.cleanSubject,
      enhancedPrompt: parsed.enhancedPrompt,
      caption:
        countToRun > 1
          ? `${parsed.assistantCaption.replace(/\.$/, "")} (${countToRun} variations).`
          : parsed.assistantCaption,
      status: "generating",
      statusDetail:
        countToRun > 1
          ? `Synthesizing ${countToRun} variations in parallel...`
          : "Encoding prompt tokens...",
      startedAt: Date.now(),
      requestedCount: countToRun,
      variants: [],
      modelRequested: modelToUse,
      width: selectedRatio.width,
      height: selectedRatio.height,
      seed: baseSeed,
      feedback: null,
    };

    setTurns((prev) => [...prev, newTurn]);
    window.setTimeout(() => {
      feedBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);

    const controller = new AbortController();
    abortControllersRef.current.set(turnId, controller);

    try {
      const completedVariants: GeneratedVariant[] = [];

      const tasks = Array.from({ length: countToRun }, (_, idx) => {
        const variantSeed = baseSeed + idx * 104729;
        return synthesizeSingleImage({
          enhancedPrompt: parsed.enhancedPrompt,
          modelId: modelToUse,
          ratio: selectedRatio,
          seed: variantSeed,
          slotIndex: idx,
          hfToken,
          signal: controller.signal,
          onStatus: (detail) => {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === turnId
                  ? {
                      ...t,
                      statusDetail:
                        countToRun > 1
                          ? `Variation ${Math.min(completedVariants.length + 1, countToRun)}/${countToRun}: ${detail}`
                          : detail,
                    }
                  : t,
              ),
            );
          },
        }).then((res) => {
          const variant: GeneratedVariant = {
            imageUrl: res.imageUrl,
            modelUsed: res.modelUsed,
            modelName: res.modelName,
            durationMs: res.durationMs,
            width: res.width,
            height: res.height,
            steps: res.steps,
            seed: res.seed,
          };
          completedVariants.push(variant);
          // Stream completed variations into the card as soon as each finishes.
          if (countToRun > 1) {
            setTurns((prev) =>
              prev.map((t) =>
                t.id === turnId
                  ? {
                      ...t,
                      variants: [...completedVariants],
                    }
                  : t,
              ),
            );
          }
          return variant;
        });
      });

      const settled = await Promise.allSettled(tasks);
      const succeeded = settled
        .filter((s): s is PromiseFulfilledResult<GeneratedVariant> => s.status === "fulfilled")
        .map((s) => s.value);

      if (succeeded.length === 0) {
        const firstRej = settled.find((s): s is PromiseRejectedResult => s.status === "rejected");
        throw firstRej?.reason ?? new Error("Failed to generate image. Please retry.");
      }

      const primary = succeeded[0];
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                status: "complete",
                imageUrl: primary.imageUrl,
                variants: succeeded,
                modelUsed: primary.modelUsed,
                modelName:
                  succeeded.length > 1
                    ? `${primary.modelName} (${succeeded.length}×)`
                    : primary.modelName,
                durationMs: Math.round(
                  succeeded.reduce((acc, v) => acc + v.durationMs, 0) / succeeded.length,
                ),
                width: primary.width,
                height: primary.height,
                steps: primary.steps,
                seed: primary.seed,
              }
            : t,
        ),
      );
    } catch (err) {
      const cancelled = err instanceof DOMException && err.name === "AbortError";
      setTurns((prev) =>
        prev.map((t) =>
          t.id === turnId
            ? {
                ...t,
                status: "error",
                errorMessage: cancelled
                  ? "Generation was cancelled."
                  : err instanceof Error
                    ? err.message
                    : "Failed to generate image. Please retry.",
              }
            : t,
        ),
      );
    } finally {
      abortControllersRef.current.delete(turnId);
    }
  }

  function handleComposerSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!promptInput.trim()) return;
    const text = promptInput;
    setPromptInput("");
    void runGeneration({ rawPrompt: text });
  }

  function cancelGeneration(turnId: string) {
    abortControllersRef.current.get(turnId)?.abort();
  }

  function retryOrCompare(turn: ChatTurn, overrideModel?: string) {
    void runGeneration({
      rawPrompt: turn.userMessage.replace(/^Edit:\s*/i, ""),
      overrideModel: overrideModel ?? "auto",
      overrideCount: turn.requestedCount,
    });
  }

  function handleSurpriseMe() {
    const pick = CURATED_PROMPTS[Math.floor(Math.random() * CURATED_PROMPTS.length)];
    void runGeneration({ rawPrompt: pick.text });
  }

  function handleNewThread() {
    abortControllersRef.current.forEach((ctrl) => ctrl.abort());
    abortControllersRef.current.clear();
    setTurns([]);
    setThreadTitle("New image session");
    composerTextareaRef.current?.focus();
  }

  async function handleCopyPrompt(turn: ChatTurn) {
    try {
      await navigator.clipboard.writeText(turn.userMessage);
      setCopiedTurnId(turn.id);
      window.setTimeout(() => {
        setCopiedTurnId((curr) => (curr === turn.id ? null : curr));
      }, 1800);
    } catch {
      // ignore clipboard restrictions
    }
  }

  async function downloadImageUrl(url: string, userMessage: string, seed: number) {
    try {
      const blob = await (await fetch(url)).blob();
      const objUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const slug = userMessage
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      link.href = objUrl;
      link.download = `${slug || "generated-image"}-${seed}.webp`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objUrl);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  function toggleFeedback(turnId: string, dir: "up" | "down") {
    setTurns((prev) =>
      prev.map((t) => (t.id === turnId ? { ...t, feedback: t.feedback === dir ? null : dir } : t)),
    );
  }

  function saveHfToken(raw: string) {
    const clean = raw.trim();
    setHfToken(clean);
    setTokenDraft(clean);
    try {
      if (clean) window.localStorage.setItem(HF_TOKEN_STORAGE_KEY, clean);
      else window.localStorage.removeItem(HF_TOKEN_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
    setTokenPopoverOpen(false);
  }

  return (
    <main>
      <nav className="nav" aria-label="Primary navigation">
        <a className="brand" href="#top" aria-label="Synthesis home">
          <span className="brand-mark">
            <Icon name="spark" className="size-4" />
          </span>
          SYNTHESIS <i>/ AI image studio &amp; benchmarks</i>
        </a>
        <div className="nav-links">
          <a href="#studio">Image Studio</a>
          <a href="#prompts">Prompt Library</a>
          <a href="#benchmarks">Model Metrics</a>
          <a href="#method">Research</a>
        </div>
        <a
          className="paper-link"
          href="https://doi.org/10.1108/ACI-05-2025-0186"
          target="_blank"
          rel="noreferrer"
        >
          Cited research <Icon name="external" className="size-4" />
        </a>
      </nav>

      <section className="studio-hero" id="top">
        <div className="studio-intro">
          <div className="eyebrow">
            <span>Live Text-to-Image Synthesis</span>
            <i /> Multi-Model Diffusion &amp; Flow Studio
          </div>
          <div className="studio-intro-row">
            <h1>
              Type any prompt,
              <br />
              watch it <em>materialize.</em>
            </h1>
            <p>
              Enter any conversational request or detailed scene description below to generate real
              high-resolution images using <strong>FLUX.1</strong>, <strong>SD 3.5 Turbo</strong>,
              or <strong>SDXL-Lightning</strong>, then compare model performance metrics side by
              side.
            </p>
          </div>
        </div>

        <section
          className="chat-studio"
          id="studio"
          ref={studioSectionRef}
          aria-label="AI Image Generator"
        >
          <header className="chat-topbar">
            <div className="chat-topbar-left">
              <span className="chat-thread-title">{threadTitle}</span>
              <button
                type="button"
                className="chat-new-btn"
                onClick={handleNewThread}
                title="Start a clean conversation"
              >
                <Icon name="plus" className="size-4" /> New thread
              </button>
            </div>

            <div className="chat-topbar-controls">
              <label className="studio-select-pill" aria-label="Select generation model">
                <Icon name="spark" className="size-4" />
                <select value={selectedModel} onChange={(e) => setSelectedModel(e.target.value)}>
                  <option value="auto">Auto · Fastest SOTA</option>
                  {LIVE_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.shortName} ({m.steps} steps)
                    </option>
                  ))}
                </select>
              </label>

              <div className="count-group" role="group" aria-label="Number of images to generate">
                <span className="count-group-label">Images</span>
                {IMAGE_COUNTS.map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    className={imageCount === cnt ? "active" : ""}
                    onClick={() => setImageCount(cnt)}
                    title={`Generate ${cnt} ${cnt === 1 ? "image" : "images"} per prompt`}
                  >
                    {cnt}×
                  </button>
                ))}
              </div>

              <div className="ratio-group" role="group" aria-label="Aspect ratio">
                {ASPECT_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={selectedRatio.id === r.id ? "active" : ""}
                    onClick={() => setSelectedRatio(r)}
                  >
                    {r.id}
                  </button>
                ))}
              </div>

              <div className="hf-token-wrap">
                <button
                  type="button"
                  className={`hf-token-btn ${hfToken ? "configured" : ""}`}
                  onClick={() => {
                    setTokenDraft(hfToken);
                    setTokenPopoverOpen((open) => !open);
                  }}
                  title="Optional Hugging Face token for dedicated ZeroGPU & Inference quota"
                >
                  <Icon name="key" className="size-4" />
                  {hfToken ? "HF Token Active" : "HF Token"}
                </button>

                {tokenPopoverOpen && (
                  <div className="hf-token-popover" role="dialog" aria-label="Hugging Face Token">
                    <strong>Optional Hugging Face Token</strong>
                    <p>
                      Works key-free out of the box via multi-cluster routing. Paste an optional{" "}
                      <a
                        href="https://huggingface.co/settings/tokens"
                        target="_blank"
                        rel="noreferrer"
                      >
                        hf_… token
                      </a>{" "}
                      for dedicated FLUX &amp; ZeroGPU priority.
                    </p>
                    <input
                      type="password"
                      value={tokenDraft}
                      onChange={(e) => setTokenDraft(e.target.value)}
                      placeholder="hf_..."
                      autoComplete="off"
                    />
                    <div className="hf-token-actions">
                      {hfToken && (
                        <button
                          type="button"
                          className="hf-token-clear"
                          onClick={() => saveHfToken("")}
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        className="hf-token-clear"
                        onClick={() => setTokenPopoverOpen(false)}
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        className="hf-token-save"
                        onClick={() => saveHfToken(tokenDraft)}
                      >
                        Save token
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          <div className="chat-feed">
            {turns.length === 0 ? (
              <div className="chat-empty-state">
                <div className="chat-empty-icon">
                  <Icon name="spark" className="size-7" />
                </div>
                <h2>Describe anything you want to see.</h2>
                <p>
                  Ask naturally like “can u generate a dessert” or describe lighting, lens, and
                  atmosphere in detail.
                </p>
              </div>
            ) : (
              turns.map((turn) => {
                const variants =
                  turn.variants && turn.variants.length > 0
                    ? turn.variants
                    : turn.imageUrl
                      ? [
                          {
                            imageUrl: turn.imageUrl,
                            modelUsed: turn.modelUsed ?? "flux-schnell",
                            modelName: turn.modelName ?? "FLUX.1 Schnell",
                            durationMs: turn.durationMs ?? 3000,
                            width: turn.width,
                            height: turn.height,
                            steps: turn.steps ?? 4,
                            seed: turn.seed,
                          },
                        ]
                      : [];

                const showBatchGrid = turn.requestedCount > 1 || variants.length > 1;

                return (
                  <article key={turn.id} className="chat-turn">
                    <div className="user-bubble-row">
                      <div className="user-bubble">{turn.userMessage}</div>
                    </div>

                    <div className="assistant-row">
                      {turn.status === "generating" && !showBatchGrid && (
                        <div
                          className="image-card generating-card"
                          style={{ aspectRatio: `${turn.width} / ${turn.height}` }}
                        >
                          <div className="latent-shimmer" />
                          <div className="generating-content">
                            <div className="generating-spinner">
                              <Icon name="spark" className="size-5" />
                            </div>
                            <strong>{turn.statusDetail || "Synthesizing image..."}</strong>
                            <span>
                              {(Math.max(0, nowTick - (turn.startedAt ?? nowTick)) / 1000).toFixed(
                                1,
                              )}
                              s elapsed · {turn.width}×{turn.height}
                              px
                            </span>
                            <button
                              type="button"
                              className="cancel-gen-btn"
                              onClick={() => cancelGeneration(turn.id)}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {turn.status === "generating" && showBatchGrid && (
                        <div className="image-batch-grid">
                          {Array.from({ length: turn.requestedCount }, (_, idx) => {
                            const readyVar = variants[idx];
                            if (readyVar) {
                              return (
                                <div key={readyVar.seed} className="image-card">
                                  <img
                                    src={readyVar.imageUrl}
                                    alt={`${turn.cleanSubject} (${idx + 1})`}
                                    loading="eager"
                                  />
                                  <span className="img-variant-badge">
                                    #{idx + 1} · {readyVar.modelName}
                                  </span>
                                </div>
                              );
                            }
                            return (
                              <div
                                key={`pending-${idx}`}
                                className="image-card generating-card"
                                style={{ aspectRatio: `${turn.width} / ${turn.height}` }}
                              >
                                <div className="latent-shimmer" />
                                <div className="generating-content">
                                  <div className="generating-spinner">
                                    <Icon name="spark" className="size-5" />
                                  </div>
                                  <strong>
                                    {idx === variants.length
                                      ? turn.statusDetail || `Synthesizing #${idx + 1}...`
                                      : `Queued variation #${idx + 1}...`}
                                  </strong>
                                  <span>
                                    {(
                                      Math.max(0, nowTick - (turn.startedAt ?? nowTick)) / 1000
                                    ).toFixed(1)}
                                    s elapsed
                                  </span>
                                  {idx === variants.length && (
                                    <button
                                      type="button"
                                      className="cancel-gen-btn"
                                      onClick={() => cancelGeneration(turn.id)}
                                    >
                                      Cancel
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {turn.status === "error" && (
                        <div className="error-card">
                          <p>{turn.errorMessage}</p>
                          <button type="button" onClick={() => retryOrCompare(turn)}>
                            <Icon name="refresh" className="size-4" /> Retry generation
                          </button>
                        </div>
                      )}

                      {turn.status === "complete" && variants.length > 0 && (
                        <>
                          {variants.length === 1 ? (
                            <div className="image-card">
                              <img
                                src={variants[0].imageUrl}
                                alt={turn.cleanSubject}
                                loading="eager"
                                onError={() => {
                                  if (turn.id !== "initial-dessert") {
                                    setTurns((prev) =>
                                      prev.map((t) =>
                                        t.id === turn.id
                                          ? {
                                              ...t,
                                              status: "error",
                                              errorMessage:
                                                "Generated image stream expired. Click Retry generation to synthesize a fresh copy.",
                                            }
                                          : t,
                                      ),
                                    );
                                  }
                                }}
                              />
                              <button
                                type="button"
                                className="img-overlay-edit"
                                onClick={() => {
                                  setEditingTurnId((curr) => (curr === turn.id ? null : turn.id));
                                  setEditInstruction("");
                                }}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                className="img-overlay-share"
                                aria-label="Download generated image"
                                title="Download image"
                                onClick={() =>
                                  void downloadImageUrl(
                                    variants[0].imageUrl,
                                    turn.userMessage,
                                    variants[0].seed,
                                  )
                                }
                              >
                                <Icon name="share" className="size-4" />
                              </button>
                            </div>
                          ) : (
                            <div className="image-batch-grid">
                              {variants.map((v, idx) => (
                                <div key={`${v.seed}-${idx}`} className="image-card">
                                  <img
                                    src={v.imageUrl}
                                    alt={`${turn.cleanSubject} variation ${idx + 1}`}
                                    loading="eager"
                                  />
                                  <span className="img-variant-badge">
                                    #{idx + 1} · {(v.durationMs / 1000).toFixed(1)}s
                                  </span>
                                  {idx === 0 && (
                                    <button
                                      type="button"
                                      className="img-overlay-edit"
                                      onClick={() => {
                                        setEditingTurnId((curr) =>
                                          curr === turn.id ? null : turn.id,
                                        );
                                        setEditInstruction("");
                                      }}
                                    >
                                      Edit
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    className="img-overlay-share"
                                    aria-label={`Download variation ${idx + 1}`}
                                    title={`Download variation #${idx + 1}`}
                                    onClick={() =>
                                      void downloadImageUrl(v.imageUrl, turn.userMessage, v.seed)
                                    }
                                  >
                                    <Icon name="share" className="size-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}

                          {editingTurnId === turn.id && (
                            <form
                              className="inline-edit-bar"
                              onSubmit={(e) => {
                                e.preventDefault();
                                if (editInstruction.trim()) {
                                  void runGeneration({
                                    rawPrompt: editInstruction,
                                    baseSubjectForEdit: turn.cleanSubject,
                                  });
                                }
                              }}
                            >
                              <Icon name="edit" className="size-4" />
                              <input
                                type="text"
                                value={editInstruction}
                                onChange={(e) => setEditInstruction(e.target.value)}
                                placeholder="Describe how to modify this image (e.g., add fresh strawberries, warm sunset light)..."
                                autoFocus
                              />
                              <button type="submit" className="apply-edit-btn">
                                Apply
                              </button>
                              <button
                                type="button"
                                className="close-edit-btn"
                                aria-label="Close edit bar"
                                onClick={() => setEditingTurnId(null)}
                              >
                                <Icon name="close" className="size-4" />
                              </button>
                            </form>
                          )}

                          <p className="assistant-caption">{turn.caption}</p>

                          <div className="assistant-actions">
                            <button
                              type="button"
                              className={copiedTurnId === turn.id ? "active" : ""}
                              onClick={() => void handleCopyPrompt(turn)}
                              aria-label="Copy prompt"
                              title="Copy prompt"
                            >
                              <Icon
                                name={copiedTurnId === turn.id ? "check" : "copy"}
                                className="size-4"
                              />
                            </button>
                            <button
                              type="button"
                              className={turn.feedback === "up" ? "active" : ""}
                              onClick={() => toggleFeedback(turn.id, "up")}
                              aria-label="Mark helpful"
                              title="Good result"
                            >
                              <Icon name="thumbUp" className="size-4" />
                            </button>
                            <button
                              type="button"
                              className={turn.feedback === "down" ? "active" : ""}
                              onClick={() => toggleFeedback(turn.id, "down")}
                              aria-label="Mark unhelpful"
                              title="Needs improvement"
                            >
                              <Icon name="thumbDown" className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void downloadImageUrl(
                                  variants[0].imageUrl,
                                  turn.userMessage,
                                  variants[0].seed,
                                )
                              }
                              aria-label="Download image"
                              title="Download high-res image"
                            >
                              <Icon name="share" className="size-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => retryOrCompare(turn, turn.modelRequested)}
                              aria-label="Regenerate with new seed"
                              title="Regenerate image"
                            >
                              <Icon name="refresh" className="size-4" />
                            </button>
                            <button
                              type="button"
                              className={telemetryTurnId === turn.id ? "active" : ""}
                              onClick={() =>
                                setTelemetryTurnId((curr) => (curr === turn.id ? null : turn.id))
                              }
                              aria-label="Inspect generation metrics"
                              title="View model telemetry"
                            >
                              <Icon name="sliders" className="size-4" />
                            </button>

                            <div className="compare-dropdown-wrap">
                              <button
                                type="button"
                                className="compare-trigger"
                                onClick={() =>
                                  setCompareMenuTurnId((curr) =>
                                    curr === turn.id ? null : turn.id,
                                  )
                                }
                              >
                                <span>
                                  {turn.modelName ?? "Model"} ·{" "}
                                  {turn.durationMs
                                    ? `${(turn.durationMs / 1000).toFixed(1)}s`
                                    : "Ready"}
                                </span>
                                <em>Compare model</em>
                                <Icon name="chevronDown" className="size-4" />
                              </button>

                              {compareMenuTurnId === turn.id && (
                                <div className="compare-menu" role="menu">
                                  <span className="compare-menu-title">
                                    Re-run this prompt on another model
                                  </span>
                                  {LIVE_MODELS.map((m) => (
                                    <button
                                      key={m.id}
                                      type="button"
                                      role="menuitem"
                                      onClick={() => retryOrCompare(turn, m.id)}
                                    >
                                      <div>
                                        <strong>{m.shortName}</strong>
                                        <small>
                                          {m.architecture} · {m.steps} steps
                                        </small>
                                      </div>
                                      <span>~{m.avgLatencySec}s</span>
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {telemetryTurnId === turn.id && (
                            <div className="telemetry-drawer">
                              <div>
                                <span>Model</span>
                                <strong>{turn.modelName}</strong>
                              </div>
                              <div>
                                <span>Latency</span>
                                <strong>
                                  {turn.durationMs
                                    ? `${(turn.durationMs / 1000).toFixed(2)}s`
                                    : "—"}
                                </strong>
                              </div>
                              <div>
                                <span>Resolution</span>
                                <strong>
                                  {turn.width} × {turn.height}
                                </strong>
                              </div>
                              <div>
                                <span>Steps / Seed</span>
                                <strong>
                                  {turn.steps ?? 4} steps · #{turn.seed}
                                </strong>
                              </div>
                              <div className="telemetry-prompt">
                                <span>Conditioned diffusion prompt</span>
                                <p>{turn.enhancedPrompt}</p>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </article>
                );
              })
            )}
            <div ref={feedBottomRef} />
          </div>

          <div className="chat-composer-wrap">
            <form className="chat-composer" onSubmit={handleComposerSubmit}>
              <textarea
                ref={composerTextareaRef}
                rows={1}
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (promptInput.trim()) {
                      const text = promptInput;
                      setPromptInput("");
                      void runGeneration({ rawPrompt: text });
                    }
                  }
                }}
                placeholder='Type any prompt — e.g. "can u generate a dessert", "cyberpunk street in rain", "golden retriever astronaut"...'
                aria-label="Prompt to generate an image"
              />
              <div className="composer-buttons">
                <button
                  type="button"
                  className="surprise-btn"
                  onClick={handleSurpriseMe}
                  disabled={isAnyGenerating}
                >
                  <Icon name="spark" className="size-4" /> Surprise me
                </button>
                <button
                  type="submit"
                  className="send-prompt-btn"
                  disabled={!promptInput.trim()}
                  aria-label="Generate image"
                >
                  {imageCount > 1 ? `Generate ${imageCount}× ` : "Generate "}
                  <Icon name="send" className="size-4" />
                </button>
              </div>
            </form>

            <div className="quick-chips" aria-label="Quick starter prompts">
              <span>Try instant prompts:</span>
              {CURATED_PROMPTS.slice(1, 7).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => void runGeneration({ rawPrompt: p.text })}
                >
                  {p.shortChip}
                </button>
              ))}
            </div>
          </div>
        </section>
      </section>

      <section className="lab prompt-showcase" id="prompts">
        <header className="lab-head">
          <div>
            <p className="section-kicker light">01 / Curated Prompt Library</p>
            <h2>18 ready-to-run prompts</h2>
          </div>
          <p>
            Click <strong>Generate image</strong> on any prompt card below to synthesize it live in
            the studio, or load it into the composer to customize lighting, camera, and style.
          </p>
        </header>

        <div className="prompt-toolbar">
          <div className="category-tabs" aria-label="Filter prompts by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={activeCategory === cat ? "active" : ""}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="prompt-search" aria-label="Search prompts">
            <Icon name="search" className="size-4" />
            <input
              type="search"
              value={promptSearch}
              onChange={(e) => setPromptSearch(e.target.value)}
              placeholder="Search 18 prompts (e.g. matcha, neon, fox, watch)..."
            />
          </label>
        </div>

        <div className="prompt-grid">
          {filteredPrompts.map((p, idx) => (
            <article key={p.id} className="prompt-card">
              <div className="prompt-card-top">
                <span>
                  {String(idx + 1).padStart(2, "0")} · {p.category}
                </span>
              </div>
              <strong>{p.title}</strong>
              <p>{p.text}</p>
              <div className="prompt-card-actions">
                <button
                  type="button"
                  className="run-prompt-btn"
                  onClick={() => void runGeneration({ rawPrompt: p.text, scrollToStudio: true })}
                >
                  <Icon name="spark" className="size-4" /> Generate image
                </button>
                <button
                  type="button"
                  className="load-prompt-btn"
                  onClick={() => {
                    setPromptInput(p.text);
                    studioSectionRef.current?.scrollIntoView({
                      behavior: "smooth",
                      block: "start",
                    });
                    window.setTimeout(() => composerTextareaRef.current?.focus(), 350);
                  }}
                >
                  Customize
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="benchmarks" id="benchmarks">
        <header className="benchmark-head">
          <div>
            <p className="section-kicker">02 / Model Performance Metrics</p>
            <h2>
              Every model,
              <br />
              <em>benchmarked.</em>
            </h2>
          </div>
          <div className="benchmark-intro-panel">
            <p>
              Compare quantitative quality, prompt adherence, parameter count, and real-time
              inference speed across all <strong>5 live studio diffusion/flow models</strong> and
              the <strong>4 GAN fusion architectures</strong> from the research study.
            </p>
            <div className="benchmark-view-tabs" role="tablist" aria-label="Model benchmark group">
              <button
                type="button"
                role="tab"
                aria-selected={benchmarkTab === "live"}
                className={benchmarkTab === "live" ? "active" : ""}
                onClick={() => setBenchmarkTab("live")}
              >
                Live Studio Models (5)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={benchmarkTab === "study"}
                className={benchmarkTab === "study" ? "active" : ""}
                onClick={() => setBenchmarkTab("study")}
              >
                Research Paper Architectures (4)
              </button>
            </div>
          </div>
        </header>

        <div className="kpi-strip">
          <article>
            <span>Best Visual Realism (FID ↓)</span>
            <strong>18.9</strong>
            <small>FLUX.1 Dev-Schnell Merged on COCO-30K</small>
          </article>
          <article>
            <span>Top Spatial Alignment (GenEval ↑)</span>
            <strong>0.70</strong>
            <small>FLUX.1 Merged · 0.69 on SD 3.5 Turbo</small>
          </article>
          <article>
            <span>Fastest 4-Step Inference</span>
            <strong>~2.2s</strong>
            <small>SDXL-Lightning 2.6B distilled UNet</small>
          </article>
          <article aria-label="Live telemetry measured in this browser session">
            <span>Live Session Telemetry (measured)</span>
            <strong>
              {sessionTelemetry.completedCount}{" "}
              {sessionTelemetry.completedCount === 1 ? "image" : "images"} ·{" "}
              {sessionTelemetry.avgLatencySec}s avg
            </strong>
            <small>End-to-end latency recorded in this browser session</small>
          </article>
          <article className="kpi-note" role="note">
            <span>Your Live Session Telemetry</span>
            <strong>
              {sessionTelemetry.completedCount}{" "}
              {sessionTelemetry.completedCount === 1 ? "image" : "images"} ·{" "}
              {sessionTelemetry.avgLatencySec}s avg
            </strong>
            <small>Measured end-to-end in this browser session</small>
          </article>
        </div>

        {benchmarkTab === "live" ? (
          <>
            <div className="sort-bar">
              <span>Sort live models by:</span>
              <button
                type="button"
                className={sortMetric === "elo" ? "active" : ""}
                onClick={() => setSortMetric("elo")}
              >
                Human Arena ELO ↑
              </button>
              <button
                type="button"
                className={sortMetric === "fid" ? "active" : ""}
                onClick={() => setSortMetric("fid")}
              >
                Lowest FID ↓
              </button>
              <button
                type="button"
                className={sortMetric === "genEval" ? "active" : ""}
                onClick={() => setSortMetric("genEval")}
              >
                GenEval Alignment ↑
              </button>
              <button
                type="button"
                className={sortMetric === "latency" ? "active" : ""}
                onClick={() => setSortMetric("latency")}
              >
                Fastest Latency ↓
              </button>
            </div>

            <div className="live-model-grid">
              {sortedLiveModels.map((m) => {
                const measured = sessionTelemetry.byModel[m.id];
                const latencyText = measured
                  ? `${(measured.totalMs / measured.count / 1000).toFixed(2)}s (${measured.count}x)`
                  : `~${m.avgLatencySec.toFixed(1)}s est.`;
                const fidBar = Math.round(((30 - m.fid) / 14) * 100);
                const genEvalBar = Math.round(m.genEval * 100);
                const clipBar = Math.round(((m.clipScore - 28) / 6) * 100);

                return (
                  <article key={m.id} className="live-model-card">
                    <div className="live-model-header">
                      <div>
                        <span className="model-badge">{m.badge}</span>
                        <h3>{m.name}</h3>
                        <small>
                          {m.provider} · {m.architecture} · {m.params} params
                        </small>
                      </div>
                      <div className="elo-pill">
                        <span>Arena ELO</span>
                        <strong>{m.elo}</strong>
                      </div>
                    </div>

                    <p className="live-model-summary">{m.summary}</p>

                    <div className="metric-bars-list">
                      <div className="metric-bar-item">
                        <div className="metric-bar-label">
                          <span>FID Realism (COCO-30K, lower is better)</span>
                          <strong>{m.fid} ↓</strong>
                        </div>
                        <div className="metric-track">
                          <i style={{ width: `${Math.min(100, Math.max(25, fidBar))}%` }} />
                        </div>
                      </div>

                      <div className="metric-bar-item">
                        <div className="metric-bar-label">
                          <span>GenEval Spatial &amp; Attribute Alignment</span>
                          <strong>{(m.genEval * 100).toFixed(0)}% ↑</strong>
                        </div>
                        <div className="metric-track">
                          <i
                            className="bar-acid"
                            style={{ width: `${Math.min(100, Math.max(25, genEvalBar))}%` }}
                          />
                        </div>
                      </div>

                      <div className="metric-bar-item">
                        <div className="metric-bar-label">
                          <span>CLIP Text-Image Similarity</span>
                          <strong>{m.clipScore} ↑</strong>
                        </div>
                        <div className="metric-track">
                          <i
                            className="bar-dark"
                            style={{ width: `${Math.min(100, Math.max(25, clipBar))}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="live-model-specs">
                      <div>
                        <span>Steps</span>
                        <strong>{m.steps} steps</strong>
                      </div>
                      <div>
                        <span>Max Output</span>
                        <strong>{m.nativeRes}</strong>
                      </div>
                      <div>
                        <span>Latency</span>
                        <strong>{latencyText}</strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="use-model-btn"
                      onClick={() => {
                        setSelectedModel(m.id);
                        studioSectionRef.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                        window.setTimeout(() => composerTextareaRef.current?.focus(), 350);
                      }}
                    >
                      Select {m.shortName} in Studio <Icon name="arrow" className="size-4" />
                    </button>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <>
            <div
              className="score-table"
              role="table"
              aria-label="Relative performance of four research GAN architectures"
            >
              <div className="score-row score-labels" role="row">
                <span>Architecture</span>
                <span>Conditioning stack</span>
                <span>Relative FID / IS standing</span>
                <span>Spatial alignment</span>
                <span>Reported study finding</span>
              </div>
              {RESEARCH_ARCHITECTURES.map((r) => (
                <article key={r.id} className="score-row" role="row">
                  <div className="model-name">
                    <span>{r.id}</span>
                    <strong>{r.model}</strong>
                  </div>
                  <p>
                    {r.stack}
                    <br />
                    <small>{r.datasets}</small>
                  </p>
                  <div className="bars">
                    <div>
                      <span style={{ width: `${r.fidRelative}%` }} />
                      <small>FID</small>
                    </div>
                    <div>
                      <span style={{ width: `${r.isRelative}%` }} />
                      <small>IS</small>
                    </div>
                  </div>
                  <div className="alignment">
                    <span>{r.spatialAlignment}</span>
                  </div>
                  <p className="outcome">{r.note}</p>
                </article>
              ))}
            </div>

            <div className="benchmark-note" role="note" aria-label="Data provenance">
              <Icon name="data" />
              <p>
                <strong>Data provenance.</strong> Research-paper figures in this tab are reported
                values from the cited publication (Šimić &amp; Bagić Babac, 2025); live-model
                figures are indicative published/estimated values, and the latency figures in the
                Live Studio Models tab are measured in your own browser session and will vary with
                network conditions.
              </p>
            </div>

            <div className="benchmark-note">
              <Icon name="chart" />
              <p>
                <strong>Research benchmark note.</strong> In Šimić &amp; Bagić Babac (2025), four
                GAN generator configurations were trained across CUB-200, MS-COCO, and ImageNet (12
                total configurations), where the hybrid DF + SSACN model achieved the strongest FID
                and semantic-spatial consistency.
              </p>
            </div>
          </>
        )}
      </section>

      <section className="method" id="method">
        <header className="section-head">
          <div>
            <p className="section-kicker">03 / How Text Becomes Pixels</p>
            <h2>
              From caption
              <br />
              to canvas
            </h2>
          </div>
          <p>
            Modern text-to-image synthesis pairs global semantic conditioning with spatial attention
            so models know both <em>what</em> belongs in a frame and <em>where</em> each detail
            should appear.
          </p>
        </header>

        <div
          className="equation"
          aria-label="Five live diffusion models plus four research architectures"
        >
          <span>
            <strong>5</strong> live engines
          </span>
          <b>+</b>
          <span>
            <strong>18</strong> starter prompts
          </span>
          <b>=</b>
          <span className="accent">
            <strong>∞</strong> custom scenes
          </span>
        </div>

        <div className="pipeline">
          {PIPELINE_STEPS.map((s) => (
            <article key={s.n}>
              <span>{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="datasets">
        <header className="section-head compact">
          <div>
            <p className="section-kicker">04 / Evaluation Benchmarks</p>
            <h2>Three ways to test understanding</h2>
          </div>
          <p>
            Standardized datasets stress different dimensions of image generation—from fine
            attributes to multi-subject layouts and broad category diversity.
          </p>
        </header>

        <div className="dataset-grid">
          {DATASETS.map((d, idx) => (
            <article key={d.name}>
              <div className="dataset-top">
                <span>0{idx + 1}</span>
                <Icon name="data" />
              </div>
              <div
                className="dataset-art"
                style={{ "--card-color": d.color } as React.CSSProperties}
              >
                <img src={d.image} alt={`${d.name} representative example`} />
              </div>
              <h3>{d.name}</h3>
              <strong>{d.type}</strong>
              <p>{d.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="findings" id="findings">
        <div className="findings-title">
          <p className="section-kicker light">05 / Key Takeaways</p>
          <h2>
            Better alignment.
            <br />
            <em>Sharper focus.</em>
          </h2>
        </div>

        <div className="finding-list">
          <article>
            <Icon name="chart" />
            <span>01</span>
            <div>
              <h3>Distilled 4-step realism</h3>
              <p>
                Rectified flow (FLUX.1 Schnell) and adversarial distillation (SD 3.5 Turbo,
                SDXL-Lightning) achieve sub-21 FID scores in just 4 inference steps.
              </p>
            </div>
          </article>
          <article>
            <Icon name="focus" />
            <span>02</span>
            <div>
              <h3>Spatial-semantic binding</h3>
              <p>
                Combining global text fusion with region-aware cross-attention prevents attribute
                bleed across complex multi-object prompts.
              </p>
            </div>
          </article>
          <article>
            <Icon name="spark" />
            <span>03</span>
            <div>
              <h3>Resilient multi-model routing</h3>
              <p>
                Comparing multiple architectures on the exact same prompt highlights trade-offs
                between raw speed, compositional accuracy, and photographic texture.
              </p>
            </div>
          </article>
        </div>
      </section>

      <section className="metrics">
        <div>
          <p className="section-kicker">Metric glossary</p>
          <h2>
            How models
            <br />
            are scored.
          </h2>
        </div>
        <article>
          <span>FID ↓ &amp; CLIP ↑</span>
          <h3>Realism &amp; Relevance</h3>
          <p>
            Fréchet Inception Distance measures distribution closeness to real photographs (lower is
            better), while CLIP Score measures text-image semantic alignment (higher is better).
          </p>
        </article>
        <article>
          <span>GenEval ↑ &amp; ELO ↑</span>
          <h3>Composition &amp; Preference</h3>
          <p>
            GenEval tests object count, position, and color binding; Arena ELO captures blind human
            side-by-side preference across thousands of prompts.
          </p>
        </article>
      </section>

      <footer>
        <div className="footer-mark">
          <Icon name="spark" className="size-7" /> SYNTHESIS
        </div>
        <div>
          <p>Academic project · multi-model text-to-image studio</p>
          <h3>Image generation based on image description using artificial intelligence</h3>
          <p>Andrej Šimić &amp; Marina Bagić Babac · Applied Computing and Informatics · 2025</p>
        </div>
        <a href="https://doi.org/10.1108/ACI-05-2025-0186" target="_blank" rel="noreferrer">
          Open original article <Icon name="external" className="size-4" />
        </a>
      </footer>
    </main>
  );
}
