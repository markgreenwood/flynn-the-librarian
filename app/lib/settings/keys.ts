export const SETTING_KEYS = {
  libbyCollectionToken: "libby.collectionToken",
  libbyLibraryName: "libby.libraryName",
  catalogSubdomain: "catalog.bibliocommons.subdomain",
} as const;

export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS];
