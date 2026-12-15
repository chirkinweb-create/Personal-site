# CLAUDE.md — Token-Efficient & Anti-Slop System

## 1. Token Economy & Execution Discipline
- **Targeted Context Only:** Never run broad exploratory searches (`grep`, `find`, `ls -R`) when the target file, component, or text is already known. Read only the specific files or line ranges needed for the task.
- **Ignore Noise:** Never read `package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `node_modules`, `dist`, `.next`, `.git`, or generated build artifacts unless explicitly asked.
- **Surgical Edits:** Modify only the relevant lines. Never rewrite, re-indent, or reformat untouched code blocks just to output a complete file.
- **Reuse Existing Stack:** Prefer packages, icon sets, and UI primitives already installed in the project. Ask before installing new dependencies.
- **Avoid Inline SVG Bloat:** Use the project's icon library or concise vector primitives rather than dumping multi-kilobyte raw `<path>` strings into JSX.
- **Build & Dev Discipline:** Rely on the running dev server / HMR for incremental UI edits. Do not run `npm run build` or full typechecks after minor visual tweaks—only at major milestones or when requested.
- **Concise Responses:** Reply in the user's language in 1–3 short sentences stating what changed and where. Skip boilerplate intros, recaps, and basic code explanations.

---

## 2. Anti-AI Visual Slop (Creative Freedom, Zero Clichés)
Choose any color palette, typography, icon pack, or layout style that fits the product's domain and brand—just avoid lazy "default LLM" templates:

- **No Default AI Aesthetic:** Do not fall back on generic dark-slate (`#0f172a`) backgrounds with neon purple/cyan gradients, floating `blur-3xl` glow orbs, or heavy colored drop-shadows unless the brand explicitly calls for them.
- **Break Cookie-Cutter Section Patterns:** Avoid repeating the cliché formula of *"centered emoji/sparkle pill badge → gradient heading → 3 identical cards with icons in circles"*. Vary layout rhythm, alignment, and component density naturally across sections.
- **Intentional Surfaces & Depth:** Any palette (light, dark, monochrome, or high-contrast chromatic) works when cohesive. Establish hierarchy through clear contrast, spacing, and crisp borders rather than slapping `backdrop-blur` glassmorphism and `shadow-2xl` onto every container.
- **Disciplined Typography:** Do not default to `bg-gradient-to-r bg-clip-text text-transparent` on headings. Create contrast via font weight, scale, italicization, or muted secondary tones, with tight display tracking and readable body widths.
- **Purposeful Motion:** Avoid gratuitous `hover:scale-105` or `hover:-translate-y-2` bounces on static cards. Keep transitions fast and tactile.
- **No Broken Stock URLs:** Never hardcode external Unsplash/Pexels links. Use local assets, custom vector graphics, or realistic product UI components built in code with domain-accurate data.

---

## 3. Anti-AI Copywriting & Data Slop
- **Banned Buzzwords:**
  - **RU:** «инновационный», «революционный», «бесшовный», «передовой», «раскройте потенциал», «новый уровень», «в современном мире», «уникальная экосистема», «масштабируйте успех», «интуитивно понятный», «магия ИИ», «под ключ».
  - **EN:** "Unlock", "Elevate", "Seamless", "Next-gen", "Revolutionize", "Supercharge", "Game-changer", "Empower", "Cutting-edge", "Delve", "Tailored", "Synergy", "Effortless".
- **No Fake Social Proof:** Never invent "Trusted by 10,000+ teams", fake "4.9/5" rating badges, or fictional testimonials.
- **Concrete Copy:** Use specific verbs, real workflows, and believable numbers instead of vague marketing fluff or `Lorem ipsum`.
- **Lean Navigation & Footers:** Include only real, functional navigation items—no bloated 4-column footers filled with dead links (`Careers`, `Press Kit`, `GDPR`, `Status`).

---

## 4. Project Design System
- Before building or changing any block, read `DESIGN-SYSTEM.md` and use only the tokens from `:root` in `styles.css`. Add a new token there (and to `DESIGN-SYSTEM.md`) instead of hardcoding values.
