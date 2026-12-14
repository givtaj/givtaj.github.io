# Aidin Givtaj

[Portfolio](https://givtaj.github.io/) · [Case studies](https://givtaj.github.io/#projects) · [GitHub profile](https://github.com/givtaj)

Static portfolio for GitHub Pages. Open `index.html` directly or run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder. The committed HTML works without a build or a package install.

## Editing the site

The introduction and biography are in `index.html`. Edit the six project descriptions, links and case studies in `projects.js`. Use `website` for the homepage, `live` for the featured example and `repo` for a public repository when available. Regenerate the project grid, case pages, sitemap and robots file with Node.

```sh
node tools/build-archive.mjs
node tools/build-projects.mjs
```

Append `--check` to each command to check for stale generated files without writing. Each project has a page under `projects/<slug>/index.html`, a website preview under `assets/sites/`, and a 1200 × 630 sharing card under `assets/social/`. The case study copy button uses the public canonical URL even during local development.

## One request. Six perspectives.

[Follow a request](./index.html#request) visits six components of a fictional notes service. Choose a device, use the arrows or play the one-minute tour. Each step compares two events or outcomes. The walkthrough makes no requests to the products. The demo links open the projects’ own interactive examples or recordings.

Use `#request/<slug>` to open a specific perspective. `story.js` handles choices, playback and links. `request-art.js` draws the model with a locally bundled Three.js r180, loaded as the walkthrough approaches the viewport. In browsers without WebGL the same buttons work over `assets/system.webp`. With JavaScript disabled the six case studies and live links remain available.

## Interactive illustrations

Choose **Scenes** to jump to a project, or use the left and right arrows. **Preview site** shows the website with separate links to its homepage and case study. **Try simulation** opens an interactive diagram. Copying a scene link includes the project and view, for example [the Stoplight demo](https://givtaj.github.io/#scene/stoplight/demo). Inputs stay in the browser and are omitted from the link.

The eBPF Tracker replay uses four recorded system calls from a Node.js test with a mock email provider. The session header and events are embedded in `projects.js` so the case study and the animation use the same timestamps. Other simulations use synthetic data. The scenes send no requests to project endpoints and collect no system traces.

| Website | Example | More |
| --- | --- | --- |
| [Aidin Givtaj](https://givtaj.github.io/) | Follow a background job from a client through an API and a queue to a worker. | [Tour](https://givtaj.github.io/#request) |
| [SleepAPI](https://sleepapi.givtaj.workers.dev/) | Change the response delay for two 503s followed by a 200. | [Case study](https://givtaj.github.io/projects/sleepapi/) · [Source](https://github.com/givtaj/sleepapi) |
| [SeeRunTime](https://seeruntime.com/) | Move two of a Tokio worker’s four queued tasks to an idle worker. | [Case study](https://givtaj.github.io/projects/seeruntime/) · [Lesson](https://seeruntime.com/#v=1&model=tokio&scenario=stealing&event=steal) |
| [Daedlo](https://daedlo.com/) | [Retry a Roots check-in](https://daedlo.com/checkin) and compare the saved record with an independent API read. | [Case study](https://givtaj.github.io/projects/daedlo/) · [Source](https://github.com/givtaj/daedlo) |
| [Stoplight](https://stoplight.givtaj.workers.dev/) | Pause a request, edit a note and release it. | [Case study](https://givtaj.github.io/projects/stoplight/) · [Source](https://github.com/givtaj/stoplight) |
| [rusta-pitest](https://rusta-pitest.givtaj.workers.dev/) | Change the number of concurrent clients in a model with a fixed 200 ms response time. | [Case study](https://givtaj.github.io/projects/rusta-pitest/) · [Source](https://github.com/givtaj/rusta-pitest) |
| [eBPF Tracker](https://ebpf-tracker.givtaj.workers.dev/) | [Replay two writes](https://givtaj.github.io/#scene/ebpf-tracker/demo) from one Node.js process, 6 ms apart. | [Case study](https://givtaj.github.io/projects/ebpf-tracker/) · [Source](https://github.com/givtaj/ebpf-tracker) |

Drag the scene to rotate it. Arrow keys rotate the model in a simulation or expanded view. Escape exits the current view. Animation stops offscreen. With reduced motion enabled, scenes start paused and running an example immediately shows the result.

`tour.js` handles routing, camera settings and slide transitions. `examples.js` drives the simulations. `orbit.js`, `flow-art.js` and `stream-art.js` draw the WebGL 2 scenes. `diagram.js` positions labels on the models and draws an SVG diagram when WebGL is unavailable. The `*-scene.webp` and `stoplight-network*.webp` images are stills from the renderer.

## Hosting and credits

For GitHub Pages, use the root of the `main` branch of `givtaj/givtaj.github.io` as the publishing source.

Website screenshots show the six public project sites. Three.js is distributed under the MIT license in `assets/vendor/three-LICENSE.txt`. The portrait is the public GitHub avatar. Geist, Instrument Serif and Skill Icons license notices are included in `assets/`. The crates.io icon uses the Cargo artwork from [rust-lang/crates.io](https://github.com/rust-lang/crates.io).
