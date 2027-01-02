/**
 * Unique editorial intros for taxonomy pages.
 * Each slug gets hand-written prose (not keyword stuffing) so listing
 * pages carry real informational value beyond the prompt grid.
 */

const CATEGORY_EDITORIAL: Record<string, string[]> = {
  "image-generation": [
    "Image generation prompts are the blueprint for tools like Midjourney, Flux, DALL-E, and Stable Diffusion. A strong prompt describes subject, lighting, lens, composition, and mood — not just a one-line idea. This category collects production-ready templates across styles so you can copy, tweak placeholders, and iterate faster.",
    "Browse by popularity to see what the community copies most, or switch to Latest for newer additions. Each page shows the full prompt text, ready to copy. Pair these with our Midjourney and Flux guides if you are learning prompt structure from scratch.",
  ],
  "cinematic-portraits": [
    "Cinematic portrait prompts aim for film-grade lighting, shallow depth of field, and emotionally grounded subjects — think neon rain, golden-hour warmth, or noir contrast. They work best when you specify camera language (35mm, anamorphic, grain) alongside wardrobe and expression.",
    "Use this collection when you need character art, editorial headshots, or mood boards that feel shot on set rather than generated from a generic description. Copy a base prompt, swap the subject and palette, then adjust aspect ratio for your target platform.",
  ],
  "product-photography": [
    "Product photography prompts focus on clean backgrounds, controlled reflections, and hero angles that e-commerce and brand teams expect. Good templates call out surface material, lighting setup (softbox, rim light), and negative space for copy overlays.",
    "Whether you are mocking up packaging, gadgets, or cosmetics, start from a proven prompt here rather than guessing adjectives.",
  ],
  "logo-design": [
    "Logo prompts balance simplicity, scalability, and brand personality. Effective templates constrain color count, geometry (wordmark vs emblem), and background treatment so outputs stay usable as vector starting points.",
    "These prompts are tuned for flat, minimal marks — not full brand systems. Copy one, replace the brand name placeholder, and iterate in your preferred image model before refining in Illustrator or Figma.",
  ],
  "anime-illustration": [
    "Anime and illustration prompts specify line weight, cel shading, palette, and character proportions distinct from photorealistic styles. The best entries reference studio aesthetics (soft watercolor, sharp shonen, retro 90s) so the model commits to a coherent look.",
    "Ideal for character sheets, visual novel assets, and fan art bases. Combine tags like chibi or cyberpunk with category filters to narrow results quickly.",
  ],
  "fantasy-characters": [
    "Fantasy character prompts cover armor, magical effects, species details, and world-building cues that generic portrait prompts miss. Strong templates separate character description from environment so you can reuse the same hero across scenes.",
    "Use this category for RPG concepts, book covers, and game pitch art.",
  ],
  architecture: [
    "Architecture prompts describe building typology, materials, time of day, and human scale. They help image models render believable perspective, fenestration, and landscaping instead of surreal structures.",
    "Browse here for interior design mood boards, urban exteriors, and conceptual massing studies. Specify aspect ratio early — wide formats suit skyline shots; portrait suits atrium interiors.",
  ],
  "abstract-art": [
    "Abstract prompts trade literal subjects for color fields, texture, motion, and composition rules. They are useful for wallpapers, album art, and presentation backgrounds where representational accuracy matters less than mood.",
    "Start from a template that defines palette and energy (calm gradient vs chaotic splatter), then layer your own constraints. These pair well with Flux and SDXL models that respond to texture vocabulary.",
  ],
  "validation-strategy": [
    "Validation and strategy prompts help you stress-test ideas before you build. They structure SWOT analysis, ICP definition, pricing sensitivity, and competitive positioning so ChatGPT or Claude answer with frameworks instead of generic encouragement.",
    "Use these when pitching investors, prioritizing roadmap bets, or running premortems. Most prompts include a test result showing what a model really returned. Swap in your product context and iterate.",
  ],
  "coding-development": [
    "Prompts for the parts of technical work where a vague question gets a vague answer: reviewing code, finding a bug, refactoring safely, writing SQL, reading a regex, untangling a spreadsheet, and practising a system design interview.",
    "Each page shows an answer from a real run and what we found when we checked it. The code review prompt was given a short route with four planted bugs. The SQL query was run on PostgreSQL, and the refactoring tests were run against both versions of the function. Some answers had mistakes, and the page says where.",
    "Paste your own code or error where the blanks are, and leave out passwords, keys and customer data. Run what comes back before you rely on it.",
  ],
  "writing-content": [
    "Prompts for messages that are hard to start: a reply to a rude email, an apology to a customer, a follow-up when nobody has answered, an introduction between two people, and a conversation you've been putting off.",
    "Each one sets a length limit and asks for the details that make a message sound like you. The test on each page shows what was filled in, the full message that came back, and what to check. The most common problem was a small promise that nobody had agreed to, such as a deadline.",
    "Change the opening line into your own words before you send it. That's the part people notice.",
  ],
  "marketing-sales": [
    "Marketing prompts generate ad copy, landing page sections, cold emails, and pitch narratives grounded in benefits and objections. They work best when you feed real customer quotes or metrics into the placeholders.",
    "Use this category for launch campaigns, lifecycle emails, and sales enablement one-pagers. Test results show how each structure held up in a real run.",
  ],
  "analysis-research": [
    "Analysis prompts structure comparisons, literature summaries, decision matrices, and research briefs. They constrain the model to cite assumptions, score options, and surface risks instead of producing vague summaries.",
    "Ideal for product research, vendor selection, and competitive teardowns. Copy the prompt, paste your source material, and ask the model to follow the embedded rubric.",
  ],
  productivity: [
    "Productivity prompts turn messy inputs into meeting notes, task breakdowns, decision logs, and weekly plans. Templates often include role assignment, due dates, and explicit next steps so output is executable.",
    "Reach for these after calls or when planning sprints. For transcript-heavy workflows, paste the full notes below the prompt.",
  ],
  "learning-education": [
    "Learning prompts explain complex topics at adjustable levels, build study plans, generate quizzes, and create spaced-repetition cards. They specify audience age, prior knowledge, and output format (analogy-heavy vs exam-focused).",
    "Teachers, students, and self-learners use this category to turn textbooks or lectures into active study material. Start with a popular template and tune difficulty in the placeholders.",
  ],
  "personal-career": [
    "Prompts for getting a job, doing well in it and leaving it: your resume and LinkedIn profile, interview stories, a gap in your work history, the first 90 days, a promotion, a request to work from home, and telling your manager you're going.",
    "They all ask for facts first, because the usual failure is an answer that sounds good and isn't true. When the resume prompt was tested, it listed the skills it couldn't find in the person's bullets instead of adding them. Other tests did slip in a claim nobody had made, and those pages point it out.",
    "Before you send anything, read it for promises you wouldn't keep and achievements you couldn't explain in an interview.",
  ],
};

/** Search titles and descriptions for the category pages that are indexed. */
const CATEGORY_META: Record<string, { title: string; description: string }> = {
  "coding-development": {
    title: "Coding Prompts for ChatGPT and Claude",
    description:
      "Prompts for code review, debugging, refactoring, SQL, regex and spreadsheets, each with a full example answer and what we found when we checked it.",
  },
  "personal-career": {
    title: "Resume, LinkedIn and Career Prompts",
    description:
      "Prompts for resumes, LinkedIn, interviews, promotions and resigning, for ChatGPT and Claude. Each shows a full example answer and what to fix in it.",
  },
  "writing-content": {
    title: "Work Email Prompts for ChatGPT and Claude",
    description:
      "Prompts for difficult work emails and conversations: rude replies, apologies, follow-ups and introductions, each with a full example to compare.",
  },
};

export function getCategoryMeta(slug: string) {
  return Object.hasOwn(CATEGORY_META, slug) ? CATEGORY_META[slug] : undefined;
}

const MODEL_EDITORIAL: Record<string, string[]> = {
  midjourney: [
    "Midjourney prompts on My Copyprompt are written for Discord-based generation: concise subject lines, explicit aspect ratios, and style tokens that survive v6 parsing. Copy a template, paste into /imagine, and adjust --ar or --style only when the curator note suggests it.",
    "Reference images in each listing show what the exact prompt produced — not stock placeholders. When remixing, keep lighting and lens language intact; swap nouns and color palettes first before rewriting structure.",
  ],
  "flux-dev": [
    "Flux Dev prompts emphasize natural language descriptions with optional JSON-style parameter blocks for steps, guidance, and seed. This collection favors balanced quality/speed settings suitable for iteration.",
    "Flux reads comma-separated descriptors well but rewards explicit material and lighting vocabulary.",
  ],
  "flux-schnell": [
    "Flux Schnell prompts prioritize fast drafts and preview frames. Templates here use shorter descriptions and lower step counts — perfect for layout exploration before moving to Flux Dev or Pro for final renders.",
    "Copy a Schnell prompt when latency matters more than micro-detail. Scale up steps in your local UI only after composition is locked.",
  ],
  "flux-pro": [
    "Flux Pro prompts target maximum fidelity: longer descriptions, precise camera specs, and tighter negative prompts. Browse here for hero marketing assets and portfolio pieces where artifact reduction matters.",
    "Use Pro when the final render matters and Dev while you are still exploring compositions.",
  ],
  "flux-kontext": [
    "Flux Kontext prompts support image+text conditioning workflows. Templates explain what to keep constant across edits (pose, product) versus what to change (background, season).",
    "Use this category when you need iterative edits without re-rolling entire scenes from scratch.",
  ],
  chatgpt: [
    "These prompts were written for ChatGPT, but they are plain text and work in other chat tools too. Fill in the blanks, paste the prompt into a new chat, and add any code, table or document it asks for in the same message.",
    "The example answers on these pages came from Claude Sonnet 5.6, not ChatGPT, so expect different wording. The notes on what to check still apply.",
  ],
  "chatgpt-5": [
    "ChatGPT 5 prompts push longer reasoning chains and multi-step deliverables. Templates specify when to show work, when to ask clarifying questions, and how to format final answers for stakeholders.",
    "Use these for research synthesis, complex planning, and agent-style tasks where earlier GPT versions might truncate detail.",
  ],
  "claude-sonnet": [
    "These prompts were written for Claude Sonnet, and the example answer on each page is a first attempt from Claude Sonnet 5.6, not edited. They are plain text, so you can use them in ChatGPT or Gemini as well.",
    "Most of them are for messages and career documents. Give real details in the blanks: where the tests were weakest, the input was usually too thin.",
  ],
  "claude-opus": [
    "Claude Opus prompts target maximum reasoning depth: multi-phase workflows, adversarial review passes, and structured debate between options.",
    "Reach for Opus templates on architecture decisions, legal-ish summaries (with human review), and novel problem decomposition.",
  ],
  gemini: [
    "Gemini prompts include multimodal hints where relevant and Google-ecosystem context (Docs, Sheets exports). Templates specify JSON or table output when integrating with automation.",
    "Ideal for fast brainstorming and mixed media tasks. Sample outputs show how Gemini formats lists versus prose.",
  ],
  "dall-e-3": [
    "DALL-E 3 prompts use conversational descriptions OpenAI rewrites internally — templates here stay declarative and avoid conflicting style cues. Specify aspect intent in plain language rather than SD-style weights.",
    "Browse for marketing visuals and conceptual illustrations where OpenAI safety filters apply.",
  ],
  "stable-diffusion-xl": [
    "SDXL prompts may include weight syntax and LoRA-friendly trigger words. This collection notes base model assumptions and recommended samplers where available.",
    "Copy prompts into Automatic1111, ComfyUI, or hosted SDXL endpoints — adjust CFG and steps per the embedded parameter block.",
  ],
  "stable-diffusion-3": [
    "Stable Diffusion 3 prompts favor natural language over tag stacks. Templates describe scene graph relationships (foreground subject, midground, background) SD3 parses well.",
    "Use for typography-heavy scenes and improved human anatomy versus SDXL baselines.",
  ],
  grok: [
    "Grok prompts assume xAI chat with optional real-time context. Templates keep tone direct and specify when to cite current events versus timeless advice.",
    "Useful for social-first drafts and punchy summaries. Replace placeholder topics with your niche before posting.",
  ],
  deepseek: [
    "DeepSeek prompts emphasize reasoning-heavy coding and math tasks. Templates request step-by-step proofs and complexity notes.",
    "Copy when cost-efficient long context matters; verify critical code paths locally after generation.",
  ],
  llama: [
    "Meta Llama prompts use explicit formatting fences because open-weight models follow delimiter cues closely. Templates stay slightly shorter than Claude equivalents.",
    "Ideal for self-hosted or API deployments where you control system prompts and stop sequences.",
  ],
  mistral: [
    "Mistral prompts target European-language quality and concise instruction following. Templates avoid overly nested bullet hierarchies.",
    "Browse for bilingual content and efficient summarization workflows.",
  ],
  perplexity: [
    "Perplexity prompts request cited research briefs and comparison tables. They tell the model how many sources to prioritize and how to flag uncertainty.",
    "Use when you need answer-engine style output with explicit reference sections.",
  ],
  copilot: [
    "Microsoft Copilot prompts integrate Office workflows: pivot tables, slide outlines, and email threads. Templates specify Microsoft 365 context.",
    "Copy before drafting in Word or Excel copilot panes; paste source data immediately after the prompt.",
  ],
  pi: [
    "Pi prompts favor conversational coaching and reflective questions. Templates keep tone warm and iterative rather than dump-final-answer mode.",
    "Use for journaling prompts, habit planning, and lightweight tutoring.",
  ],
  ideogram: [
    "Ideogram prompts highlight typography and poster layouts where text-in-image quality matters. Templates separate headline copy from visual description.",
    "Essential for event graphics and merch mockups; specify font mood even if exact spelling is edited later in design tools.",
  ],
  "leonardo-ai": [
    "Leonardo AI prompts include platform-specific preset hints and Alchemy settings where available.",
    "Browse for game assets and stylized illustration batches.",
  ],
  "adobe-firefly": [
    "Adobe Firefly prompts respect commercial-safe training constraints. Templates avoid branded characters and focus on stock-friendly compositions.",
    "Use when generating assets destined for Adobe Creative Cloud workflows.",
  ],
  imagen: [
    "Google Imagen prompts mirror Gemini image generation best practices: single-scene clarity, explicit lighting, and restrained attribute count.",
    "Copy for photorealistic scenes where Imagen 3 quality is available in your region.",
  ],
  recraft: [
    "Recraft prompts target vector-friendly illustration and brand-consistent iconography. Templates specify flat color limits and stroke weight.",
    "Ideal for UI illustration kits and editable SVG starting points.",
  ],
  "any-llm": [
    "Model-agnostic prompts avoid vendor-specific syntax so you can reuse them in ChatGPT, Claude, Gemini, or open models. They rely on universal patterns: role, task, constraints, output format.",
    "Start here when sharing prompts publicly or migrating between tools — tune temperature per your provider's docs.",
  ],
};

function categoryFallback(name: string, description: string | null): string[] {
  const blurb = description ?? `${name} prompts for major AI tools`;
  return [
    `This ${name.toLowerCase()} collection on My Copyprompt gathers free, copy-paste-ready templates. ${blurb.charAt(0).toUpperCase()}${blurb.slice(1)}.`,
    "Each listing includes the full prompt and, on most pages, a note on using it and a test result. No account is required to copy — sign in only if you want to save favorites or submit your own.",
  ];
}

function modelFallback(
  name: string,
  type: "image" | "text",
  promptCount: number,
): string[] {
  const kind = type === "image" ? "image generation" : "chat and text";
  return [
    `These ${promptCount} prompts are built specifically for ${name} — ${kind} workflows. Copy any template in one click and paste it directly into ${name}.`,
    "Popular sort surfaces prompts with the most copies and saves; Latest shows newer entries. Where a prompt has a curator note, read it before changing parameters — it may document temperature, aspect ratio, or safety rephrases that matter for this model.",
  ];
}

export function getCategoryEditorial(
  slug: string,
  name: string,
  description: string | null,
): string[] {
  return CATEGORY_EDITORIAL[slug] ?? categoryFallback(name, description);
}

export function getModelEditorial(
  slug: string,
  name: string,
  type: "image" | "text",
  promptCount: number,
): string[] {
  const specific = MODEL_EDITORIAL[slug];
  if (specific) return specific;
  return modelFallback(name, type, promptCount);
}

export function getTagEditorial(tagName: string, promptCount: number): string[] {
  return [
    `${promptCount} ${promptCount === 1 ? "prompt" : "prompts"} tagged #${tagName}. Open one to see the full text, notes on using it and, on most pages, an example of the result.`,
  ];
}

/** Minimum published prompts for a tag page to be indexable. */
export const MIN_TAG_PROMPTS_FOR_INDEX = 5;

/** Minimum published prompts for a category or model page to be indexed, listed in the sitemap, or shown on the home page. */
export const MIN_LISTING_PROMPTS_FOR_INDEX = 5;
