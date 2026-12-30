# From a browser gesture to a reviewable claim

## Independent observations

Each test starts with a closed ticket. The driver issues one or two actions and reads the page’s log and state after each. The page has no API to set a fabricated event history. The driver verifies the visible status and stamp class separately from the event log.

The recorder keeps only eight event or effect names plus pointer cancellation, control roles, input categories and state. It records Enter and Space only, with no free text or coordinates. Each run stores the browser build. No real ticket, user data, game assets or production logs enter the corpus.

The original recording used Playwright 1.62.1 with device scale 1 and a 390 × 844 viewport. An action group is one Playwright tap, click, keypress or specified drag. The driver waits 38 ms plus execution overhead between normal actions. The spaced case adds 550 ms. It also checks for later changes over 95 ms at the end. This protocol suits a synchronous two-control fixture. It cannot establish physical timing, intent, assistive-technology behavior or the number of inputs in unrelated application logs.

## Reproduce the browser observations

Browser replay is optional. In a disposable checkout with the locked Knolo dependencies installed, use a matching Playwright installation. These optional setup commands require downloads if those browsers are absent.

```sh
npm install --no-save --package-lock=false --ignore-scripts --no-audit --no-fund playwright@1.62.1
npx --no-install playwright install chromium webkit
npm run capture
```

The driver opens a local file in isolated headless contexts. It blocks HTTP and HTTPS requests and service workers. Chromium also sets the context offline. WebKit uses request blocking because its offline mode can reject file navigation. The HTML content policy disallows external connections.

[The runner](scripts/capture.cjs) writes a candidate in a fresh capture directory and compares it with [the recorded observations](observations.js). It never edits the archive. Exit code 2 flags any changed trace or build for review. A changed build alone does not imply a regression. Browser test failures exit with code 1.

## Use the classifier

The checker is specific to a ticket with the roles `preview`, `stamp`, `gate` and `outside`. Each event has a type, role and input or trigger. The compact text format uses `event/target/via`. A dash denotes no reported pointer type. In a complete input group, the observed effect directly follows its trigger.

```js
import './contract.js'
import './observations.js'
const run = globalThis.ticketObservations.find(x => x.id === 'w-once')
console.log(globalThis.ticketContract.assess(run))
console.log(globalThis.ticketContract.assess({...run, boundaries: null}))
```

For another preview and confirm flow, replace the two controls and observed effects with an isolated local fixture. Keep the input boundaries in the independent driver, map the control roles, and observe a real final state in addition to logging the dispatched events. Run a mouse, keyboard, touch and canceled-input control. Preserve incomplete evidence as unknown. Avoid applying the decision function to live purchases.

## What a receipt adds

The image is generated from the input contract and ten paired observations. The [catalog](scripts/catalog.mjs) serializes the observations without storing the expected verdicts in the trace records. The queries bind to a pinned image and specific retrieved object ranges. The [reader](scripts/decide.mjs) checks that the full returned text matches the accompanying observations, then parses that text and passes only the recorded input groups and state to [the contract](contract.js).

A search can verify successfully with no basis for attributing a stamp to one physical tap. The blind control makes this boundary visible. Removing driver grouping from each of the twenty recorded runs gives twenty review decisions even though the archive remains intact.

The [replay script](scripts/replay.mjs) uses only isolated temporary directories. With `--record` it produces a new candidate directory and prints its location. Review any new image, pins, examples and evidence as a set before distributing them. Never add real profiles or session logs to the public corpus.
