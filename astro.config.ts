import fs from "node:fs";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import expressiveCode from "astro-expressive-code";
import robotsTxt from "astro-robots-txt";
import { unified } from "@astrojs/markdown-remark";
import { defineConfig } from "astro/config";
import { expressiveCodeOptions } from "./src/site.config";

import remarkDirective from "remark-directive";
import remarkMath from "remark-math";
import { rehypeBasePath } from "./src/plugins/rehype-base-path";
import { remarkAdmonitions } from "./src/plugins/remark-admonitions";
import { remarkReadingTime } from "./src/plugins/remark-reading-time";
import { rehypeTableScroll } from "./src/plugins/rehype-table-scroll";
import { getExternalPostIds, getPostLastModified } from "./src/utils/sitemap";
import { remarkHasMath } from "./src/plugins/remark-has-math";

import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import rehypeUnwrapImages from "rehype-unwrap-images";

// Defaults to root; the deploy workflow sets BASE_PATH for subpath hosts
// (GitHub Pages project sites). See "Base path" in the README.
const BASE_PATH = process.env.BASE_PATH || "/";
const START_URL = BASE_PATH.endsWith("/") ? BASE_PATH : `${BASE_PATH}/`;
const postLastModified = getPostLastModified();
const externalPostIds = getExternalPostIds();

export default defineConfig({
	site: process.env.SITE_URL || "https://r1ru.github.io",
	base: BASE_PATH,
	output: "static",
	compressHTML: true,
	build: {
		inlineStylesheets: "always",
	},
	integrations: [
		expressiveCode(expressiveCodeOptions),
		sitemap({
			changefreq: "weekly",
			priority: 0.7,
			filter(page) {
				const path = new URL(page).pathname.slice(START_URL.length);
				const id = path.match(/^posts\/(.+?)\/?$/)?.[1];
				return !(id && externalPostIds.has(decodeURIComponent(id)));
			},
			serialize(item) {
				const path = new URL(item.url).pathname.slice(START_URL.length);
				const id = path.match(/^posts\/(.+?)\/?$/)?.[1];
				const lastmod = id && postLastModified.get(decodeURIComponent(id));
				if (lastmod) item.lastmod = lastmod.toISOString();
				return item;
			},
		}),
		mdx(),
		robotsTxt(),
		(await import("@playform/compress")).default(),
	],
	// Astro 7 defaults to Sätteri; opt back into remark/rehype. Plugins go
	// inside unified() only — top-level arrays would double-run them.
	markdown: {
		processor: unified({
			rehypePlugins: [
				rehypeUnwrapImages,
				rehypeTableScroll,
				[rehypeBasePath, { base: BASE_PATH }],
				// rehype-katex must run before rehype-external-links so the latter
				// doesn't rewrite anchors inside katex's emitted DOM.
				rehypeKatex,
				[
					rehypeExternalLinks,
					{
						rel: ["nofollow", "noreferrer"],
						target: "_blank",
					},
				],
			],
			remarkPlugins: [
				remarkReadingTime,
				remarkDirective,
				remarkAdmonitions,
				remarkMath,
				remarkHasMath,
			],
			remarkRehype: {
				footnoteLabelProperties: {
					className: [""],
				},
			},
		}),
	},
	// https://docs.astro.build/en/guides/prefetch/
	prefetch: true,
	vite: {
		optimizeDeps: {
			exclude: ["@resvg/resvg-js"],
		},
		plugins: [tailwindcss(), rawFonts([".ttf", ".woff"])],
	},
});

function rawFonts(ext: string[]) {
	return {
		name: "vite-plugin-raw-fonts",
		// @ts-expect-error:next-line
		transform(_, id) {
			if (ext.some((e) => id.endsWith(e))) {
				const buffer = fs.readFileSync(id);
				return {
					code: `export default ${JSON.stringify(buffer)}`,
					map: null,
				};
			}
		},
	};
}
