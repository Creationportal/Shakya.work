import type { MetadataRoute } from "next";

const BASE = "https://shakya.work";

/**
 * sitemap.xml — public routes only. Private routes (/settings, /cv, /vault)
 * are deliberately excluded.
 */
const PUBLIC_ROUTES: { path: string; priority?: number; changeFrequency?: string }[] = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/about", priority: 0.8 },
  { path: "/ailab", priority: 0.8 },
  { path: "/ailab/projects", priority: 0.7 },
  { path: "/ailab/agents", priority: 0.6 },
  { path: "/ideas/agent-operation-flow", priority: 0.6 },
  { path: "/ailab/simulation", priority: 0.7 },
  { path: "/projects", priority: 0.8 },
  { path: "/trading", priority: 0.7 },
  { path: "/ideas", priority: 0.8 },
  { path: "/skills", priority: 0.6 },
  { path: "/research", priority: 0.8 },
  { path: "/research/langbot-24-7", priority: 0.7 },
  { path: "/research/dingtalk-bots", priority: 0.7 },
  { path: "/research/ai-pinger-terms", priority: 0.7 },
  { path: "/research/fde-field-guide", priority: 0.7 },
  { path: "/projects/teambot-simulator", priority: 0.7 },
  { path: "/projects/tone-companion", priority: 0.7 },
  { path: "/projects/pinger-console", priority: 0.7 },
  { path: "/projects/dsaver", priority: 0.7 },
  { path: "/projects/shak-ai", priority: 0.7 },
  { path: "/contact", priority: 0.8 },
  { path: "/privacy", priority: 0.3 },
  { path: "/terms", priority: 0.3 },
  { path: "/accessibility", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((r) => ({
    url: `${BASE}${r.path}`,
    lastModified: new Date(),
    changeFrequency: r.changeFrequency as MetadataRoute.Sitemap[number]["changeFrequency"],
    priority: r.priority,
  }));
}
