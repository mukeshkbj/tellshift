# How AI and JetBrains tools built TellShift

This file records each agent task: the goal, the tool, the prompt, what the agent produced, what the human corrected, and the test result.

## Tools

| Tool | Used for |
|---|---|
| PyCharm | Pipeline code, tests, profiling |
| WebStorm | Web app |
| JetBrains Air | Agent workspace (Junie, Claude) |

## Log

### 2026-12-20: Idea selection and design review
- **Goal:** pick the category and idea with the best chance to win.
- **What happened:** three models (Claude Sonnet 5.5, GPT-6.3 Astra, Grok 4.7) proposed ideas independently from one shared brief. All three chose Category 1. A second round reviewed the design as a pro analyst and as a judge.
- **Human correction:** two models disagreed on whether the yunie Vyse result could be reproduced. A check of `meta/games.csv` showed 7 Cloud9 GC Lotus maps, which matched the split one model used.
- **Result:** design revision 2, which adds frozen setup definitions, the pre-barrier rule and backtesting.
