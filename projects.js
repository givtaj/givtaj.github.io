// The project grid and Next links use this order. The walkthrough has its own sequence.
// Keep the website homepage separate from the specific example shown by the demo.
const projects = [
  {
    slug: "seeruntime",
    name: "SeeRunTime",
    accent: "#83e7fb",
    category: "Runtime visualization",
    question: "Who picks up the next task?",
    summary: "Step through Rust’s Tokio runtime as an idle worker takes two tasks from a busy worker’s queue.",
    website: "https://seeruntime.com/",
    live: "https://seeruntime.com/#v=1&model=tokio&scenario=stealing&event=steal",
    action: "Open lesson",
    repo: null,
    description: "Explore a simulation of work stealing in Rust’s Tokio runtime. Step through the moment two workers share four queued tasks.",
    paragraphs: [
      "A diagram can show two workers and their queues. I wanted to show the instant a task changes hands, so I built SeeRunTime around events you can pause, replay and step through in either direction.",
      "In this simulation, Worker A has four tasks and Worker B has none. I made the queue counts visible at each step so you can rewind the transfer and see exactly where the two tasks came from."
    ],
    evidence: [
      ["Before", "A has 4 tasks. B has 0."],
      ["Transfer", "B takes 2 tasks from A."],
      ["After", "Each worker has 2 queued tasks."]
    ],
    takeaway: "The four tasks are still waiting to run. What changed is which worker can pick them up.",
    resources: [
      ["Browse models", "https://seeruntime.com/#models"],
      ["Sketch a request", "https://seeruntime.com/#sketch"],
      ["Read the guide", "https://seeruntime.com/guide.html"]
    ]
  },
  {
    slug: "stoplight",
    name: "Stoplight",
    accent: "#ff8d8a",
    category: "Chrome extension",
    question: "What did the browser send?",
    summary: "Pause a request in Chrome, edit one JSON field and see which title reaches the app.",
    website: "https://stoplight.givtaj.workers.dev/",
    live: "https://stoplight.givtaj.workers.dev/#demo",
    action: "Try the editor",
    repo: "https://github.com/givtaj/stoplight",
    description: "See how Stoplight lets you pause a Fetch or XHR request in one Chrome tab, inspect the JSON and choose which version to send.",
    paragraphs: [
      "When a saved note looks wrong, I want to compare what I typed with the JSON the browser sent. I built Stoplight to hold an outgoing request in Chrome’s side panel while I inspect it.",
      "In the browser demo, I keep the form untouched and change just the title in the request body. You can send either version to the simulated app and compare the result without installing the extension."
    ],
    evidence: [
      ["Form title", "Red light"],
      ["Continue unchanged", "The app receives “Red light”."],
      ["Continue edited", "The app receives “Green light”."]
    ],
    takeaway: "Changing one field while the form stays the same isolates the effect of the request body.",
    resources: [
      ["Add to Chrome", "https://chromewebstore.google.com/detail/stoplight/hmiegichaapkmpplleopipdbpdfafhpk"],
      ["Try it with a note", "https://github.com/givtaj/stoplight#try-it-with-a-note"],
      ["Permissions and privacy", "https://stoplight.givtaj.workers.dev/#privacy"]
    ]
  },
  {
    slug: "sleepapi",
    name: "SleepAPI",
    accent: "#ffb083",
    category: "HTTP client testing",
    question: "Would a retry send it twice?",
    summary: "Simulate a provider accepting an email and dropping the reply. Should the worker send it again?",
    website: "https://sleepapi.givtaj.workers.dev/",
    live: "https://sleepapi.givtaj.workers.dev/#demo",
    action: "Try a lost reply",
    repo: "https://github.com/givtaj/sleepapi",
    description: "Test email and SMS workers locally with SleepAPI. Compare a blind retry with a receipt check when the provider accepts a message but the reply is lost.",
    paragraphs: [
      "A worker can lose its connection after a provider accepts an email. I built SleepAPI to reproduce that awkward moment locally, with no real messages leaving the machine.",
      "I compare two recorded synthetic runs. Both workers got zero bytes back. On restart, one sent the email again. The other checked the simulated provider’s receipt and skipped the retry."
    ],
    evidence: [
      ["First attempt", "Accepted, then the reply was lost."],
      ["Retry", "2 simulated acceptances"],
      ["Check receipt", "1 simulated acceptance"]
    ],
    takeaway: "A missing reply leaves the outcome uncertain. The receipt shows whether the provider accepted the first attempt.",
    resources: [
      ["Retry sequences and delays", "https://github.com/givtaj/sleepapi#also-included-generic-retry-sequences-and-delays"],
      ["Rust crate", "https://crates.io/crates/sleepapi"],
      ["TypeScript client", "https://www.npmjs.com/package/@sleepapi/client"]
    ]
  },
  {
    slug: "rusta-pitest",
    name: "rusta-pitest",
    accent: "#ffd378",
    category: "API checks and load tests",
    question: "What can a load test miss?",
    summary: "Compare two ways to send traffic through a one-second stall, then inspect the responses.",
    website: "https://rusta-pitest.givtaj.workers.dev/",
    live: "https://rusta-pitest.givtaj.workers.dev/#report",
    action: "Inspect report",
    repo: "https://github.com/givtaj/rusta-pitest",
    description: "Explore how request scheduling affects latency measurements and how rusta-pitest can catch a wrong account in a valid HTTP 200 response.",
    paragraphs: [
      "A client that waits for each reply sends fewer requests when a server slows down. I built a simulation that lets you switch to a fixed schedule and see how many requests encounter the same stall.",
      "I also want to know whether the API returned the right data. In this recorded test with synthetic accounts, the response passed the schema check. Comparing the tenant IDs exposed the error."
    ],
    evidence: [
      ["Response", "HTTP 200, valid schema"],
      ["Tenant IDs", "Expected 101 and 202. Received 303."],
      ["Verdict", "Assertion failed, exit code 1"]
    ],
    takeaway: "The status code and schema both looked right. The account-specific check caught the wrong result.",
    resources: [
      ["Compare the stall", "https://rusta-pitest.givtaj.workers.dev/#simulation"],
      ["Run a local check", "https://rusta-pitest.givtaj.workers.dev/#install"],
      ["JSON report format", "https://github.com/givtaj/rusta-pitest/blob/v0.1.0-alpha.12/docs/json-reports.md"]
    ]
  },
  {
    slug: "ebpf-tracker",
    name: "ebpf-tracker",
    accent: "#89b6ff",
    category: "Linux system calls",
    question: "Which file did the worker open?",
    summary: "Replay two file opens from a Rust service and compare what Linux returned for each path.",
    website: "https://ebpf-tracker.givtaj.workers.dev/",
    live: "https://ebpf-tracker.givtaj.workers.dev/#explorer",
    action: "Explore trace",
    repo: "https://github.com/givtaj/ebpf-tracker",
    description: "Follow a synthetic Axum worker trace in ebpf-tracker. Compare a successful Linux file open with an ENOENT result and inspect the original JSON.",
    paragraphs: [
      "When a service reports a missing file, I want to know which process tried to open it and the exact path it used. I built ebpf-tracker to record selected Linux system calls and replay them after the container stops.",
      "For the public example, I paired a successful open with a missing file in a synthetic Axum trace. Select either event to compare the path, process ID and kernel return value against the original JSON."
    ],
    evidence: [
      ["Process", "axum-worker, PID 42"],
      ["file-open-control.txt", "File descriptor 3"],
      ["fixture-missing-input.txt", "−2 (ENOENT), file not found"]
    ],
    takeaway: "Linux gave the worker a descriptor for the first path. The trace leaves the contents of that file unknown.",
    resources: [
      ["Replay locally", "https://ebpf-tracker.givtaj.workers.dev/#guide"],
      ["Source trace", "https://github.com/givtaj/ebpf-tracker/blob/v0.2.0-alpha.5/crates/ebpf-tracker-viewer/demo-library/axum-missing-file.jsonl"],
      ["Capture guide", "https://github.com/givtaj/ebpf-tracker/blob/v0.2.0-alpha.5/docs/in-container.md"]
    ]
  },
  {
    slug: "daedlo",
    name: "Daedlo",
    accent: "#7bf0c4",
    category: "Browser testing",
    question: "Did the change survive a reload?",
    summary: "The app says “Saved.” Reload the page and compare what you see with an independent API read.",
    website: "https://daedlo.com/",
    live: "https://daedlo.com/demo.html#roots-recording",
    action: "View recording",
    repo: "https://github.com/givtaj/daedlo",
    description: "See how Daedlo verifies a browser save. Compare the steps that ran, the entry the app displayed and the record an independent API read found.",
    paragraphs: [
      "I built Daedlo to answer three questions about a browser test. Did the steps run? What did the app show? What did it actually store?",
      "In a recorded Roots test with synthetic data, I followed a keyboard save from the browser to the Journal. An independent API read found one new row. Reloading brought back the same entry without another write."
    ],
    evidence: [
      ["Browser", "10 of 10 steps completed"],
      ["App", "The Journal displayed the entry."],
      ["Independent read", "1 new row, still there after reload"]
    ],
    takeaway: "The same row survived a reload, and the reload caused no additional writes.",
    resources: [
      ["Try the save press", "https://daedlo.com/"],
      ["Run the sample", "https://daedlo.com/#run"],
      ["Documentation", "https://daedlo.com/docs"]
    ]
  }
];
