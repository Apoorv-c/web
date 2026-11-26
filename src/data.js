/* ═══════════════════════════════════════════════════════════════════
   CONTENT — edit this file to make the site yours.
   Everything the page renders comes from here except the live demo.
═══════════════════════════════════════════════════════════════════ */

export const ME = {
  first: "Apoorv",
  last: "Verma",
  role: "AI/ML & Software Developer",
  location: "Greater Noida, IN",
  email: "vapoorv2@gmail.com",
  github: "https://github.com/Apoorv-c",
  linkedin: "https://www.linkedin.com/in/apoorv-verma-7a150131b",
  leetcode: "https://leetcode.com/u/apoorv_c/",
  resume: "#",
  status: "Open to AI/ML internships",
  blurb:
    "I build things at the intersection of models and systems — training pipelines, inference that runs in a browser, and interfaces that make the output legible.",
};

export const MARQUEE = [
  "Machine learning",
  "Systems programming",
  "Transformers",
  "Full-stack",
  "Computer vision",
  "Open source",
  "Retrieval",
  "Low-level C++",
];

export const PROJECTS = [
  {
    id: "01",
    title: "RadAssist",
    kind: "Medical AI",
    desc: "Radiology co-pilot for chest X-rays: EfficientNet-B4 scores 14 CheXpert observations with independent sigmoids, Grad-CAM and SHAP explain each call, a clinical logic layer filters findings, and an LLM drafts the report with a local and rule-based fallback.",
    tags: ["PyTorch", "EfficientNet-B4", "Grad-CAM", "SHAP", "FastAPI"],
    repo: "#",
    live: null,
  },
  {
    id: "02",
    title: "VisionForge",
    kind: "Deep learning",
    desc: "Transfer-learning image classifier. A pretrained MobileNetV2 backbone with its head swapped for the target classes, trained over 1,000+ augmented images on CUDA and checkpointed so inference reloads without retraining.",
    tags: ["PyTorch", "MobileNetV2", "CUDA", "Transfer learning"],
    repo: "#",
    live: null,
  },
  {
    id: "03",
    title: "Chaos Engine",
    kind: "Graphics",
    desc: "A 2D engine built from the ground up in C/C++ and OpenGL — VAO/VBO pipeline, GLSL shader management, a custom entity-component system, scene hierarchy, asset browser and camera controls. Written to learn what Unity and Unreal hide.",
    tags: ["C++", "OpenGL", "GLSL", "ECS"],
    repo: "#",
    live: null,
  },
];

export const CAPABILITIES = [
  {
    n: "01",
    title: "Modelling",
    body: "Training and evaluating small-to-mid models end to end: data prep, fine-tuning, error analysis, and the boring parts that decide whether it works.",
    items: ["PyTorch", "scikit-learn", "NumPy", "Pandas", "Hugging Face"],
  },
  {
    n: "02",
    title: "Vision & runtime",
    body: "Getting models off the notebook and into something users touch — quantised weights, ONNX export, WebGL and in-browser inference.",
    items: ["OpenCV", "ONNX", "TensorFlow.js", "MediaPipe"],
  },
  {
    n: "03",
    title: "Backend",
    body: "APIs that stay honest about latency and cost: typed request paths, sensible caching, and retrieval that does not fall over on real queries.",
    items: ["FastAPI", "REST", "MySQL", "Firebase", "Node"],
  },
  {
    n: "04",
    title: "Interface",
    body: "Front-ends for tools people use daily. Mostly React, mostly obsessed with the interaction details nobody writes tickets for.",
    items: ["React", "TypeScript", "Tailwind", "Figma"],
  },
  {
    n: "05",
    title: "Systems",
    body: "Where the abstractions leak. Shells, memory, processes — the reason I can read a stack trace instead of guessing.",
    items: ["C++", "C", "Linux", "Git", "Docker"],
  },
];

export const EXPERIENCE = [
  {
    period: "Feb 2026 — Present",
    role: "Open Source Contributor",
    org: "Open Source Connect Global",
    note: "Contributing to community projects — mostly tooling, bug fixes and docs.",
  },
  {
    period: "Nov 2025 — Present",
    role: "Senior Lead",
    org: "IEEE BU Student Chapter",
    note: "Running technical sessions and mentoring juniors through their first builds.",
  },
  {
    period: "Jul 2025 — Nov 2025",
    role: "Open Source Contributor",
    org: "Girls Script Summer of Code",
    note: "Shipped features across mentored repositories during the programme.",
  },
  {
    period: "Sep 2024 — Aug 2025",
    role: "Junior Core",
    org: "GeeksforGeeks College Chapter",
    note: "Organised DSA workshops and contest practice for the chapter.",
  },
];

export const AWARDS = [
  "2nd Runner-up — Research Hackathon 2025, Bennett University",
  "Open Source Contributor — Open Source Connect Global, 2026",
];

export const FACTS = [
  { k: "Based in", v: "India" },
  { k: "Studying", v: "B.Tech CSE" },
  { k: "Expected", v: "2028" },
  { k: "CGPA", v: "8.3 / 10" },
];

export const LINKS = [
  { label: "Email", value: ME.email, href: `mailto:${ME.email}` },
  { label: "GitHub", value: "@Apoorv-c", href: ME.github },
  { label: "LinkedIn", value: "apoorv-verma", href: ME.linkedin },
  { label: "LeetCode", value: "apoorv_c", href: ME.leetcode },
];

export const NAV = [
  { id: "work", label: "Work" },
  { id: "lab", label: "Lab" },
  { id: "stack", label: "Stack" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
];
