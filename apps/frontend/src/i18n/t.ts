import enAbout from "./en/about.json";
import enApiDocs from "./en/api-docs.json";
import enArticles from "./en/articles.json";
import enCompare from "./en/compare.json";
import enDashboardApiKeys from "./en/dashboard/api-keys.json";
import enDashboardFeedback from "./en/dashboard/feedback.json";
import enDashboardGoals from "./en/dashboard/goals.json";
import enDashboardHome from "./en/dashboard/home.json";
import enDashboard from "./en/dashboard/index.json";
import enDashboardPage from "./en/dashboard/page.json";
import enDashboardPayout from "./en/dashboard/payout.json";
import enDashboardProfile from "./en/dashboard/profile.json";
import enDashboardWidget from "./en/dashboard/widget.json";
import enDevelopers from "./en/developers.json";
import enFeatures from "./en/features.json";
import enHome from "./en/home.json";
import enHosted from "./en/hosted.json";
import enLegal from "./en/legal.json";
import enPayouts from "./en/payouts.json";
import enPress from "./en/press.json";
import enPricing from "./en/pricing.json";
import enShared from "./en/shared.json";

const dictionaries = {
  en: {
    ...enShared,
    ...enHome,
    ...enHosted,
    ...enDashboard,
    ...enDashboardHome,
    ...enDashboardWidget,
    ...enDashboardGoals,
    ...enDashboardPage,
    ...enDashboardPayout,
    ...enDashboardProfile,
    ...enDashboardApiKeys,
    ...enDashboardFeedback,
    ...enLegal,
    ...enDevelopers,
    ...enApiDocs,
    ...enFeatures,
    ...enCompare,
    ...enPricing,
    ...enArticles,
    ...enAbout,
    ...enPayouts,
    ...enPress,
  },
} as const;

export type LocaleKey = keyof typeof dictionaries;

export type Dictionary = (typeof dictionaries)[LocaleKey];

export function dictionary(locale: string): Dictionary {
  return dictionaries[(locale as LocaleKey) in dictionaries ? (locale as LocaleKey) : "en"];
}
