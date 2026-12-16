import {
  processData as defaultProcessData,
  projectsData as defaultProjectsData,
  servicesData as defaultServicesData,
  siteConfig as defaultSiteConfig,
  whyWorkWithMeData as defaultWhyWorkWithMeData,
  type PortfolioContentBundle,
  type SiteConfig,
} from "@/data/portfolio";
import {
  deleteStoredContentJson,
  readStoredContentJson,
  writeStoredContentJson,
} from "./db";

export type { PortfolioContentBundle };

const CONTENT_STORE_KEY = "portfolio_bundle_v1";

export function getDefaultPortfolioContent(): PortfolioContentBundle {
  return {
    siteConfig: structuredClone(defaultSiteConfig),
    projects: structuredClone(defaultProjectsData),
    services: structuredClone(defaultServicesData),
    process: structuredClone(defaultProcessData),
    whyWorkWithMe: structuredClone(defaultWhyWorkWithMeData),
  };
}

function mergeSiteConfig(
  defaults: SiteConfig,
  override?: Partial<SiteConfig>
): SiteConfig {
  if (!override) return defaults;
  return {
    ...defaults,
    ...override,
    seo: { ...defaults.seo, ...(override.seo ?? {}) },
    navLinks: Array.isArray(override.navLinks)
      ? override.navLinks
      : defaults.navLinks,
    hero: {
      ...defaults.hero,
      ...(override.hero ?? {}),
      primaryCta: {
        ...defaults.hero.primaryCta,
        ...(override.hero?.primaryCta ?? {}),
      },
      secondaryCta: {
        ...defaults.hero.secondaryCta,
        ...(override.hero?.secondaryCta ?? {}),
      },
    },
    about: {
      ...defaults.about,
      ...(override.about ?? {}),
      paragraphs: Array.isArray(override.about?.paragraphs)
        ? override.about.paragraphs
        : defaults.about.paragraphs,
      targetClients: Array.isArray(override.about?.targetClients)
        ? override.about.targetClients
        : defaults.about.targetClients,
    },
    showreel: {
      ...defaults.showreel,
      ...(override.showreel ?? {}),
    },
    contact: {
      ...defaults.contact,
      ...(override.contact ?? {}),
      primaryInstagram: {
        ...defaults.contact.primaryInstagram,
        ...(override.contact?.primaryInstagram ?? {}),
      },
      secondaryInstagram: {
        ...defaults.contact.secondaryInstagram,
        ...(override.contact?.secondaryInstagram ?? {}),
      },
      budgetRanges: Array.isArray(override.contact?.budgetRanges)
        ? override.contact.budgetRanges
        : defaults.contact.budgetRanges,
    },
    footer: {
      ...defaults.footer,
      ...(override.footer ?? {}),
    },
  };
}

export async function getPortfolioContent(): Promise<PortfolioContentBundle> {
  const defaults = getDefaultPortfolioContent();

  try {
    const raw = await readStoredContentJson(CONTENT_STORE_KEY);
    if (!raw) return defaults;

    const parsed = JSON.parse(raw) as Partial<PortfolioContentBundle>;
    return {
      siteConfig: mergeSiteConfig(defaults.siteConfig, parsed.siteConfig),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : defaults.projects,
      services: Array.isArray(parsed.services)
        ? parsed.services
        : defaults.services,
      process: Array.isArray(parsed.process)
        ? parsed.process
        : defaults.process,
      whyWorkWithMe: Array.isArray(parsed.whyWorkWithMe)
        ? parsed.whyWorkWithMe
        : defaults.whyWorkWithMe,
    };
  } catch {
    return defaults;
  }
}

export async function savePortfolioContent(
  next: PortfolioContentBundle
): Promise<PortfolioContentBundle> {
  const defaults = getDefaultPortfolioContent();
  const normalized: PortfolioContentBundle = {
    siteConfig: mergeSiteConfig(defaults.siteConfig, next.siteConfig),
    projects: Array.isArray(next.projects) ? next.projects : defaults.projects,
    services: Array.isArray(next.services) ? next.services : defaults.services,
    process: Array.isArray(next.process) ? next.process : defaults.process,
    whyWorkWithMe: Array.isArray(next.whyWorkWithMe)
      ? next.whyWorkWithMe
      : defaults.whyWorkWithMe,
  };

  await writeStoredContentJson(CONTENT_STORE_KEY, JSON.stringify(normalized));
  return normalized;
}

export async function resetPortfolioContent(): Promise<PortfolioContentBundle> {
  await deleteStoredContentJson(CONTENT_STORE_KEY);
  return getDefaultPortfolioContent();
}
