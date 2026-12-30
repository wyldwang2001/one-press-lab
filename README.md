# One press

**Can one tap stamp a ticket that was closed when the tap began?** In this fixture, yes. Switching the reveal from pointerdown to click kept the ticket open for a second deliberate action. A 450 ms guard also stopped the accidental stamp, but it swallowed a real second tap.

This is a small browser regression lab and a pinned Knolo knowledge pack. It uses a fictional paper ticket. No real purchase or account is involved.

## Try it in a minute

Download the repository and open [index.html](index.html) locally. No server, library or network connection is needed.

1. Try **On press**. Tap **Open ticket** just once. On a desktop with a mouse, compare the recorded touch runs on the right.
2. Select **On click** and repeat. Use a second tap to stamp.
3. In the recorded runs, change Chromium to WebKit. Look at the click on Stamp. WebKit reports `mouse` for that click even though the driver sent one touch action.
4. Hide the input boundaries. The recorded ticket state survives, but the checker withholds its input-count verdict.

The left column shows live events. Only the recorded runs have independent driver grouping. The checker never derives a physical tap count from a click label.

## What happened

| Input sent to the fixture | Reveal or guard | Chromium | WebKit |
|---|---|---|---|
| One tap | Pointer down | Stamped | Stamped |
| One tap | Native click | Open | Open |
| Two quick taps | Native click | Stamped | Stamped |
| Two quick taps | 450 ms guard | Open, second tap lost | Open, second tap lost |
| Two spaced taps | 450 ms guard | Stamped | Stamped |
| One mouse click | Pointer down | Open | Open |
| Drag off, release | Pointer down | Opened too early | Opened too early |
| Drag off, release | Native click | Closed | Closed |
| Enter twice | Native click | Stamped | Stamped |
| Space twice | Native click | Stamped | Stamped |

**A useful control.** In the early reveal, both desktop mouse clicks landed on the common container, which has no action. Both touch runs clicked the new button, even though Chromium released on the old one and WebKit released on the new one. A mouse-only smoke test would miss the failure here.

## Replay without installing anything

Use Node 22 or later. The archived observations and the decision function are plain JavaScript.

```sh
npm test
node scripts/explain.mjs w-once
node scripts/explain.mjs w-once --blind
```

The second command reports an unintended stamp. The third keeps the observed stamp and returns `unknown` because driver grouping is unavailable. The readout links both the contract receipt and the observation receipt. It works offline and does not perform bundle verification by itself.

## Verify with Knolo

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run verify
```

Only the dependency installation needs the registry. The replay runs offline. It builds the image from the synthetic observations in an empty temporary home, compares its bytes to [ticket.v5](evidence/ticket.v5), then mounts the issued image on a local stdio server. All roots for skills, memory and transcripts are empty. No global config, credentials, API keys or hosted service are needed.

The run checks six archived bundles and citations, repeats six searches, compares the returned object IDs and byte windows, and reads all eleven records with `knolo_get`. It decodes the retrieved records to recompute the twenty outcomes. A valid receipt for the policy cannot stand in for an observation. A separate negative test swaps those receipts and requires the application to reject the mismatch.

| Knolo image pin | Value |
|---|---|
| sha256 | `a188a62fc44277023e283ba9e6f4bbf4c066bd00d13b0dcfa585615a8bf78e96` |
| stateRoot | `sha256-5b6133f71032b72e7728a38f6d090245dff7ae200010fd22edbd1ebb4e08b31a` |

| Search | Returned records | Archived evidence |
|---|---|---|
| `independent driver boundaries` | Input contract | [Verify](evidence/policy.verify.json) · [Cite](evidence/policy.cite.json) |
| `"one tap overlap"` | Early reveal, click control | [Verify](evidence/one.verify.json) · [Cite](evidence/one.cite.json) |
| `"second tap"` | Rapid, guarded and delayed inputs | [Verify](evidence/speed.verify.json) · [Cite](evidence/speed.cite.json) |
| `"mouse click on the overlapping buttons"` | Mouse control | [Verify](evidence/device.verify.json) · [Cite](evidence/device.cite.json) |
| `"mouse release outside"` | Canceled drags | [Verify](evidence/cancel.verify.json) · [Cite](evidence/cancel.cite.json) |
| `keyboard activations` | Enter and Space | [Verify](evidence/keys.verify.json) · [Cite](evidence/keys.cite.json) |

For just the first tap comparison after installation, run the pinned CLI directly.

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify evidence/one.bundle.json --pack evidence/ticket.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite evidence/one.bundle.json --pack evidence/ticket.v5
```

[Review index](evidence/review.json) joins each receipt and citation to its document windows. Fresh receipts have new IDs. The archived statements cover retrieval integrity. The experiment, input grouping and state assertions support the behavior claims separately.

## Reuse and limits

[Capture and reuse guide](METHOD.md) explains the trace format, browser run and scope. The recorded browsers were Playwright Chromium 151.0.7922.34 and WebKit 26.5 in a 390 × 844 touch-enabled headless context. These observations describe this fixture and those builds. They do not measure any physical phone or prove a universal fix.

The workflow follows Knolo’s [pack guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/pack-share-mount.md), [receipt guide](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/receipt-bundle.md) and [verified answers](https://github.com/HiveForensics-AI/knolo-core/blob/main/docs/guides/verified-answer.md). Locked versions include Box 0.1.2, CLI 6.2.11, MCP 0.2.4 and Core 6.2.4.

OpenAI Codex authored the original demo, code, explanations and test scenarios and ran the experiments at the entrant’s request. The observation files contain events from automated browser runs. The original contribution is offered under [Apache-2.0](LICENSE). Dependencies keep their own licenses.
