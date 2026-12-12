# Aidin Givtaj

A single-page portfolio for GitHub Pages. Open `index.html` directly or run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder. There is no build step.

Edit the introduction, project list and biography in `index.html`. The slide copy, links and camera settings are in `tour.js`. The technology picker uses `stack.js` and `stack.css`. The rest of the layout is in `styles.css`.

## Interactive illustrations

Choose **Scenes** to jump to a project, or use the left and right arrows. **Try simulation** opens an interactive diagram. Copying a scene link includes the project and view, for example [the Stoplight demo](https://givtaj.github.io/#scene/stoplight/demo). Inputs stay in the browser and are omitted from the link.

All seven simulations use synthetic data. They send no requests to project endpoints and collect no system traces.

| Scene | Example |
| --- | --- |
| Aidin Givtaj | Follow a background job from a client through an API and a queue to a worker. |
| [SleepAPI](https://github.com/givtaj/sleepapi) | Change the response delay for two 503s followed by a 200. |
| [SeeRunTime](https://seeruntime.com/#v=1&model=tokio&scenario=stealing&event=steal) | Move two of a Tokio worker’s four queued tasks to an idle worker. |
| [Daedlo](https://daedlo.com/) | Test whether a saved value survives a reload. |
| [Stoplight](https://github.com/givtaj/stoplight#try-it-with-a-note) | Pause a request, edit a note and release it. |
| [rusta-pitest](https://github.com/givtaj/rusta-pitest) | Change the number of concurrent clients in a model with a fixed 200 ms response time. |
| [ebpf-tracker](https://github.com/givtaj/ebpf-tracker) | Pick a process and replay its system calls. |

Drag the scene to rotate it. Arrow keys rotate the model in a simulation or expanded view. Escape exits the current view. Animation stops offscreen. With reduced motion enabled, scenes start paused and running an example immediately shows the result.

`examples.js` drives the simulations. `orbit.js`, `flow-art.js` and `stream-art.js` draw the WebGL 2 scenes. `diagram.js` positions labels on the models and draws an SVG diagram when WebGL is unavailable. The `*-scene.webp` and `stoplight-network*.webp` images are stills from the renderer.

## Hosting and credits

For GitHub Pages, use the root of the `main` branch of `givtaj/givtaj.github.io` as the publishing source.

The Daedlo artwork and save-flow screenshot come from [Daedlo](https://daedlo.com/). The portrait is the public GitHub avatar. Geist, Instrument Serif and Skill Icons license notices are included in `assets/`. The crates.io icon uses the Cargo artwork from [rust-lang/crates.io](https://github.com/rust-lang/crates.io).
