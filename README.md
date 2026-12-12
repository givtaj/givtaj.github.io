# Aidin Givtaj

A single-page portfolio for GitHub Pages. Open `index.html` directly or run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder. There is no build step.

Edit the copy in `index.html` and the layout in `styles.css`. The introduction and project descriptions follow the [GitHub profile README](https://github.com/givtaj/givtaj).

## Interactive illustrations

`orbit.js` draws three project examples with WebGL 2. They run entirely in the browser with synthetic events. No requests are sent to the projects.

- [Stoplight](https://github.com/givtaj/stoplight#try-it-with-a-note) holds an outgoing notes request while its title is edited.
- [SleepAPI](https://github.com/givtaj/sleepapi) illustrates two HTTP 503 responses followed by a 200.
- [SeeRunTime](https://seeruntime.com/#v=1&model=tokio&scenario=stealing&event=steal) shows a Tokio worker taking two of another worker’s four queued tasks.

Drag the scene to rotate it. Expand it for event captions and keyboard rotation with the arrow keys. Escape returns to the introduction. The animation stops offscreen and starts paused for visitors who prefer reduced motion. The two `stoplight-network*.webp` files are stills from the renderer for devices without WebGL or JavaScript.

## Hosting and credits

For GitHub Pages, use the root of the `main` branch of `givtaj/givtaj.github.io` as the publishing source.

The Daedlo artwork and save-flow screenshot come from [Daedlo](https://daedlo.com/). The portrait is the public GitHub avatar. Geist, Instrument Serif and Skill Icons license notices are included in `assets/`. The crates.io icon uses the Cargo artwork from [rust-lang/crates.io](https://github.com/rust-lang/crates.io).
