export type Language = "en" | "uk";

export interface AppCopy {
  readonly appName: string;
}

const COPY: Record<Language, AppCopy> = {
  en: {
    appName: "Inhale",
  },
  uk: {
    appName: "Inhale",
  },
};

export function getAppCopy(language: Language = "en"): AppCopy {
  return COPY[language];
}
