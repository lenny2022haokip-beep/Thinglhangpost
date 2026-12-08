import type {
  Article,
  AudioBriefing,
  GovtRecruitmentPortal,
  GovtScheme,
  LocalAd,
  LocalJob,
  SaheiIssue,
  SportsMatch,
  SportsStory,
  WeatherAdvisory,
} from "@/types/news";

export interface LocalCmsCollections {
  articles: Article[];
  saheiIssues: SaheiIssue[];
  localAds: LocalAd[];
  jobs: LocalJob[];
  sportsMatches: SportsMatch[];
  sportsStories: SportsStory[];
  schemes: GovtScheme[];
  portals: GovtRecruitmentPortal[];
  weatherAdvisories: WeatherAdvisory[];
  audioBriefings: AudioBriefing[];
}

export type CmsCollectionKey = keyof LocalCmsCollections;

export interface LocalCmsData extends LocalCmsCollections {
  deletedIds: Partial<Record<CmsCollectionKey, string[]>>;
}

const STORAGE_KEY = "tp_local_cms_v1";

const EMPTY_CMS: LocalCmsData = {
  articles: [],
  saheiIssues: [],
  localAds: [],
  jobs: [],
  sportsMatches: [],
  sportsStories: [],
  schemes: [],
  portals: [],
  weatherAdvisories: [],
  audioBriefings: [],
  deletedIds: {},
};

function persistLocalCms(next: LocalCmsData) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }
}

export function readLocalCms(): LocalCmsData {
  if (typeof window === "undefined") return EMPTY_CMS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_CMS;
    const parsed = JSON.parse(raw) as Partial<LocalCmsData>;
    return {
      ...EMPTY_CMS,
      ...parsed,
      deletedIds: parsed.deletedIds || {},
    };
  } catch {
    return EMPTY_CMS;
  }
}

export function upsertLocalCms<K extends CmsCollectionKey>(
  key: K,
  item: LocalCmsCollections[K][number]
): LocalCmsData {
  const current = readLocalCms();
  const list = current[key] as { id: string }[];
  const existsIdx = list.findIndex((entry) => entry.id === item.id);
  const nextList =
    existsIdx >= 0
      ? list.map((entry, idx) => (idx === existsIdx ? item : entry))
      : [item, ...list];

  const prevDeleted: string[] = current.deletedIds?.[key] || [];
  const nextDeleted = prevDeleted.filter((delId) => delId !== item.id);

  const next: LocalCmsData = {
    ...current,
    [key]: nextList,
    deletedIds: {
      ...current.deletedIds,
      [key]: nextDeleted,
    },
  };
  persistLocalCms(next);
  return next;
}

export function appendLocalCms<K extends CmsCollectionKey>(
  key: K,
  item: LocalCmsCollections[K][number]
): LocalCmsData {
  return upsertLocalCms(key, item);
}

export function removeLocalCms<K extends CmsCollectionKey>(
  key: K,
  id: string
): LocalCmsData {
  const current = readLocalCms();
  const prevDeleted: string[] = current.deletedIds?.[key] || [];
  const nextDeleted = prevDeleted.includes(id) ? prevDeleted : [...prevDeleted, id];

  const next: LocalCmsData = {
    ...current,
    [key]: (current[key] as { id: string }[]).filter((entry) => entry.id !== id),
    deletedIds: {
      ...current.deletedIds,
      [key]: nextDeleted,
    },
  };
  persistLocalCms(next);
  return next;
}

export function mergeCmsList<T extends { id: string }>(
  key: CmsCollectionKey,
  baseItems: T[],
  localCms: LocalCmsData
): T[] {
  const deletedSet = new Set(localCms.deletedIds?.[key] || []);
  const localItems = (localCms[key] as unknown as T[]).filter(
    (entry) => !deletedSet.has(entry.id)
  );
  const overrideMap = new Map(localItems.map((entry) => [entry.id, entry]));
  const baseIds = new Set(baseItems.map((entry) => entry.id));

  const newLocalOnly = localItems.filter((entry) => !baseIds.has(entry.id));
  const mergedBase = baseItems
    .filter((entry) => !deletedSet.has(entry.id))
    .map((entry) => overrideMap.get(entry.id) ?? entry);

  return [...newLocalOnly, ...mergedBase];
}
