// Run with Node after editing projects.js. Use --check to detect stale pages.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const root = new URL("../", import.meta.url);
const source = await readFile(new URL("projects.js", root), "utf8");
const projects = runInNewContext(source + "\nprojects;", {}, { filename: "projects.js" });
const origin = "https://givtaj.github.io/";
const canonical = ({ slug }) => `${origin}projects/${slug}/`;
const escape = text => text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

async function output(path, content) {
  const file = new URL(path, root);
  if (process.argv.includes("--check")) {
    if (await readFile(file, "utf8") !== content) throw new Error(`Stale ${path}. Run node tools/build-projects.mjs`);
    return;
  }
  await mkdir(new URL(".", file), { recursive: true });
  await writeFile(file, content);
}

const icons = {
  arrow: "M3 12h17m-7-7 7 7-7 7",
  external: "M5 19 19 5M6.5 5H19v12.5",
  cube: "m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10",
  link: "m9 15 6-6m-2.5 8-2.6 2.6a5.3 5.3 0 0 1-7.5-7.5L5 9.5M11.5 7l2.6-2.6a5.3 5.3 0 0 1 7.5 7.5L19 14.5"
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`;

function evidence(project) {
  if (!project.capture) return `<h2 class="label">In the demo</h2>
        <dl>
          ${project.evidence.map(([label, value]) => `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join("\n          ")}
        </dl>`;

  const [session, ...events] = project.capture;
  const first = events[0];
  const rows = events.map(event => {
    const time = event.timestamp_unix_ms - session.timestamp_unix_ms;
    const result = event.errno === 115 ? "EINPROGRESS" : `${event.return_value} bytes`;
    return `<details>
          <summary><span>+${time} ms</span> <code>${escape(event.kind)}</code> <strong>${result}</strong></summary>
          <pre><code>${escape(JSON.stringify(event, null, 2))}</code></pre>
        </details>`;
  });
  return `<h2 class="label">Test capture · ${escape(first.comm)} · PID ${first.pid} · fd ${first.fd}</h2>
        <p>Times start at capture. Open a call to see its JSON.</p>
        ${rows.join("\n        ")}`;
}

function page(project, next) {
  const { slug, accent, resources, repo } = project;
  const name = escape(project.name);
  const title = `${name} · Aidin Givtaj`;
  const image = `${origin}assets/social/${slug}.jpg`;
  const description = escape(project.description);
  const live = escape(project.live);
  const links = repo ? [...resources, ["Source on GitHub", repo]] : resources;
  return `<!doctype html>
<!-- Generated from projects.js by tools/build-projects.mjs -->
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="theme-color" content="#070811">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="author" content="Aidin Givtaj">
  <link rel="canonical" href="${canonical(project)}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="Aidin Givtaj">
  <meta property="og:url" content="${canonical(project)}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${name} by Aidin Givtaj · ${escape(project.category)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${image}">
  <link rel="icon" href="../../assets/monogram.svg" type="image/svg+xml">
  <link rel="stylesheet" href="../../case.css">
  <noscript><style>.actions a[href*="#scene/"], header .back { display: none; }</style></noscript>
  <script defer src="../../case.js"></script>
</head>
<body style="--accent: ${accent}">
  <div class="art" style="background-image: url(../../assets/${slug}-scene.webp)" aria-hidden="true"></div>
  <header>
    <a class="brand" href="../../index.html" aria-label="Aidin Givtaj home">
      <img src="../../assets/monogram.svg" alt="" width="54" height="30"><span>Aidin Givtaj</span>
    </a>
    <nav aria-label="Project">
      <a class="back" href="../../index.html#request/${slug}">${icon("arrow")} Follow a request</a>
      <button type="button" id="copy" hidden>${icon("link")}<span aria-live="polite">Copy link</span></button>
      <input id="url" aria-label="Copy this page link" value="${canonical(project)}" readonly hidden>
    </nav>
  </header>
  <main>
    <section class="hero" aria-labelledby="name">
      <div>
        <p class="label category">${escape(project.category)}</p>
        <h1 id="name">${name}<span aria-hidden="true">.</span></h1>
        <p class="summary">${escape(project.summary)}</p>
        <div class="actions">
          <a class="primary" href="${live}">${escape(project.action)} ${icon("external")}</a>
          <a href="../../index.html#scene/${slug}/demo">${icon("cube")} ${project.capture ? 'Replay in 3D' : 'Try simulation'}</a>
        </div>
      </div>
      <a class="preview" href="${escape(project.website)}" aria-label="Visit the ${name} website">
        <span class="bar" aria-hidden="true"><i></i>${new URL(project.website).hostname}<span>Website ${icon("external")}</span></span>
        <img src="../../assets/sites/${slug}.webp" width="1366" height="850" alt="${name} website preview" fetchpriority="high">
      </a>
    </section>
    <div class="story">
      <section>
        <p class="label">Why I built it</p>
        <h2>${escape(project.question)}</h2>
        ${project.paragraphs.map(text => `<p>${escape(text)}</p>`).join("\n        ")}
      </section>
      <section${project.capture ? ' id="trace"' : ''}>
        ${evidence(project)}
        <p class="takeaway">${escape(project.takeaway)}</p>
      </section>
    </div>
    <section class="resources">
      <h2 class="label">Resources</h2>
      <ul>
        ${links.map(([label, href]) => `<li><a href="${escape(href)}">${escape(label)} ${icon("external")}</a></li>`).join("\n        ")}
      </ul>
    </section>
  </main>
  <footer>
    <a class="back" href="../../index.html#projects">${icon("arrow")} All projects</a>
    <a class="next" style="--accent: ${next.accent}" href="../${next.slug}/index.html" rel="next">
      <span class="label">Next project</span>
      <span>${escape(next.name)} ${icon("arrow")}</span>
    </a>
  </footer>
</body>
</html>
`;
}

for (const [index, project] of projects.entries()) {
  await output(`projects/${project.slug}/index.html`, page(project, projects[(index + 1) % projects.length]));
}
await output("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${[origin, ...projects.map(canonical)].map(url => `<url><loc>${url}</loc></url>`).join("\n  ")}
</urlset>
`);
await output("robots.txt", `User-agent: *
Allow: /

Sitemap: ${origin}sitemap.xml
`);
