import { readFileSync } from "node:fs";
import JetBrainsMono from "@/assets/fonts/jetbrainsmono-regular.ttf";
import NewsreaderSemiBold from "@/assets/fonts/newsreader-semibold.ttf";
import { getAllPosts } from "@/data/post";
import { siteConfig } from "@/site-config";
import { formatBylineDate } from "@/utils/date";
import { Resvg } from "@resvg/resvg-js";
import type { APIContext, InferGetStaticPropsType } from "astro";
import { render } from "astro:content";
import satori, { type SatoriOptions } from "satori";
import { html } from "satori-html";

const ogOptions: SatoriOptions = {
	fonts: [
		{ data: Buffer.from(NewsreaderSemiBold), name: "Newsreader", style: "normal", weight: 600 },
		{ data: Buffer.from(JetBrainsMono), name: "JetBrains Mono", style: "normal", weight: 400 },
		{
			data: readFileSync("src/assets/fonts/noto-sans-jp-regular.ttf"),
			name: "Noto Sans JP",
			style: "normal",
			weight: 400,
		},
	],
	height: 630,
	width: 1200,
};

const SEP = " · ";

const markup = (host: string, title: string, byline: string) => {
	const size = title.length > 80 ? 48 : title.length > 50 ? 64 : 76;
	return html`<div tw="flex flex-col justify-center w-full h-full px-20" style="background-color: #1a1715; font-family: Newsreader;">
		<div tw="flex items-center mb-12" style="font-family: JetBrains Mono; color: #dfad76; font-size: 30px;">
			<div tw="mr-5" style="background-color: #dfad76; width: 56px; height: 3px;"></div>
			${host}
		</div>
		<div style="color: #fbf6ec; font-weight: 600; font-size: ${size}px; line-height: 1.12;">
			${title}
		</div>
		<div tw="mt-12" style="font-family: JetBrains Mono; font-size: 26px; color: #d1c3af;">
			${byline}
		</div>
	</div>`;
};

type Props = InferGetStaticPropsType<typeof getStaticPaths>;

export async function GET(context: APIContext) {
	const { pubDate, title, readingTime } = context.props as Props;
	const host = context.site?.host ?? siteConfig.title;
	const byline = pubDate
		? [siteConfig.profile.name, formatBylineDate(new Date(pubDate)), readingTime]
				.filter(Boolean)
				.join(SEP)
		: siteConfig.profile.name;
	const svg = await satori(markup(host, title, byline), ogOptions);
	const png = new Resvg(svg).render().asPng();
	return new Response(new Uint8Array(png), {
		headers: {
			"Cache-Control": "public, max-age=31536000, immutable",
			"Content-Type": "image/png",
		},
	});
}

export async function getStaticPaths() {
	const posts = await getAllPosts();
	const filtered = posts.filter(({ data }) => !data.ogImage);
	const items = await Promise.all(
		filtered.map(async (post) => {
			const { remarkPluginFrontmatter } = await render(post);
			const readingTime =
				(remarkPluginFrontmatter as { minutesRead?: string })?.minutesRead ?? "";
			return {
				params: { slug: post.id },
				props: {
					pubDate: post.data.publishDate.toISOString(),
					title: post.data.title,
					readingTime,
				},
			};
		}),
	);
	return [
		...items,
		{
			params: { slug: "site" },
			props: { pubDate: null, title: siteConfig.description, readingTime: "" },
		},
	];
}
