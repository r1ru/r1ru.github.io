import assert from "node:assert/strict";
import { test } from "node:test";
import { createMarkdownProcessor } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import { remarkHasMath } from "../src/plugins/remark-has-math.ts";

const renderer = await createMarkdownProcessor({ remarkPlugins: [remarkMath, remarkHasMath] });

test("Inline and display math enable the KaTeX stylesheet", async () => {
	for (const source of ["Inline $x$.", "$$\nx^2\n$$"]) {
		const { metadata } = await renderer.render(source);
		assert.equal(metadata.frontmatter.hasMath, true);
	}
});

test("Dollar signs inside code do not enable KaTeX", async () => {
	const { metadata } = await renderer.render("Code: `$x$`.");
	assert.equal(metadata.frontmatter.hasMath, undefined);
});
