import { getAllPosts, sortMDByDate } from "@/data/post";
import { siteConfig } from "@/site-config";
import { absoluteUrl } from "@/utils/path";
import rss from "@astrojs/rss";

export const GET = async () => {
	const posts = sortMDByDate(await getAllPosts());

	return rss({
		title: siteConfig.title,
		description: siteConfig.description,
		site: absoluteUrl("/", import.meta.env.SITE),
		items: posts.map((post) => ({
			title: post.data.title,
			pubDate: post.data.publishDate,
			link: post.data.externalUrl ?? `posts/${post.id}/`,
		})),
	});
};
