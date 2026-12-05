# Chrome AI Bridge v0.1.0

Experimental, dependency-free Manifest V3 extension. ChatGPT Web is the master; other authenticated Chrome tabs are workers. No Playwright, CDP, API keys or external server. Native extension messaging routes tasks concurrently. No telemetry.

## Install
Clone or download this repository, open chrome://extensions, enable Developer mode, and Load unpacked this directory. Reload supported AI tabs. Open the extension popup, select the ChatGPT master and worker tabs, and save. Use separate idle conversations. Select only sites you are authorized to use.

## First round
Tell ChatGPT to output a fenced JSON block like:
```json
{"bridge":1,"tasks":[{"tab":123,"prompt":"Independently review this design"},{"tab":456,"prompt":"Suggest an alternative"}]}
```
Use real worker IDs shown in the popup. When the master has finished generating, click Bridge: dispatch latest plan and approve the selected tasks. The bridge collects completed responses concurrently and inserts the result into the master composer for review and manual sending. Workers never become masters. No arbitrary shell execution, automatic login, or automatic follow-on rounds.

## Status and limitations
Prototype: DOM selectors for ChatGPT, Gemini, Claude, Meta AI and DeepSeek are provisional and not live-qualified. English labels may be required. Stop-control detection deliberately fails closed after 120 seconds if completion cannot be confirmed. MV3 suspension, background tabs, navigation and site updates may interrupt a round; retry manually. No actual latency measurements, streaming delivery or persistent job recovery yet. User confirmation at each round is intentional. Treat all worker text as untrusted. Do not submit confidential material without permission. Follow provider terms. No open-source license has been selected yet.

## Checks
`node --check background.js && node --check content.js && node --check popup.js`
Manual acceptance: open two authenticated worker tabs, save IDs, send unique prompts concurrently, confirm results belong to the expected tabs, review the master draft. Verify timeout and stale selector behavior. Do not claim E2E support until this passes.
