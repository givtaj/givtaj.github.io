// Refresh the homepage cards after editing projects.js. Use --check to detect drift.
import { readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const root = new URL("../", import.meta.url);
const source = await readFile(new URL("projects.js", root), "utf8");
const projects = runInNewContext(source + "\nprojects;", {}, { filename: "projects.js" });
const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

function card(project) {
  const { slug, accent } = project;
  const name = escape(project.name);
  const action = escape(project.action);
  const source = project.repo ? `
            <a href="${escape(project.repo)}" aria-label="${name} source on GitHub">${icon("github")} GitHub</a>` : "";
  return `        <article id="${slug}" aria-labelledby="${slug}-title" style="--accent: ${accent}">
          <a class="case-study" href="./projects/${slug}/index.html">
            <img src="./assets/sites/${slug}.webp" width="1366" height="850" loading="lazy" decoding="async" alt="">
            <h3 id="${slug}-title">${name}</h3>
            <span>Case study ${icon("arrow")}</span>
          </a>
          <p>${escape(project.summary)}</p>
          <div class="project-actions">
            <a href="${escape(project.website)}" aria-label="${name} website">Website ${icon("external")}</a>
            <a href="${escape(project.live)}" aria-label="${action} on ${name}">${action} ${icon("external")}</a>
            <a class="scene-jump" href="#scene/${slug}/demo" aria-label="3D demo of ${name}">${icon("cube")} 3D demo</a>${source}
          </div>
        </article>`;
}

const file = new URL("index.html", root);
const html = await readFile(file, "utf8");
const start = "<!-- project grid -->";
const end = "<!-- /project grid -->";
const before = html.indexOf(start);
const after = html.indexOf(end);
if (before < 0 || after < before || before !== html.lastIndexOf(start) || after !== html.lastIndexOf(end)) {
  throw new Error("Expected one pair of project grid markers in index.html");
}
const cards = projects.map(card).join("\n");
const updated = html.slice(0, before + start.length) + "\n" + cards + "\n        " + html.slice(after);
if (updated !== html) {
  if (process.argv.includes("--check")) throw new Error("Stale project grid. Run node tools/build-archive.mjs");
  await writeFile(file, updated);
}
