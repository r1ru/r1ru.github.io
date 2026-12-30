export interface ProfileConfig {
	name: string;
	email: string;
	github: string;
	twitter: string;
}

export interface SiteConfig {
	date: {
		locale: string | string[] | undefined;
		options: Intl.DateTimeFormatOptions;
	};
	description: string;
	lang: string;
	ogLocale: string;
	sortPostsByUpdatedDate: boolean;
	title: string;
	profile: ProfileConfig;
	hideThemeCredit?: boolean;
}

export interface SiteMeta {
	lang?: string;
	articleDate?: string | undefined;
	articleModified?: string | undefined;
	description?: string;
	noindex?: boolean;
	ogImage?: string | undefined;
	title: string;
}

export type AdmonitionType = "tip" | "note" | "important" | "caution" | "warning";
