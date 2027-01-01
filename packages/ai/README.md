# `@naazhi/ai`

Privacy-first AI foundation for **Naazhi (`naazhi.now`)** across Web, iOS and Android.

## Non-negotiable invariant

**`@naazhi/core` is always ground truth.** An AI model never computes a Rahu Kalam interval,
Nakshatra, planetary longitude, Dasa date or Porutham factor. Instead:

1. `routeCalendarQuery()` parses Tamil, Tanglish and English questions locally into deterministic
   `@naazhi/core` parameters.
2. `buildDailyFactGraph()` / `buildDasaFactGraph()` emit a strict, PII-free **Fact Graph** carrying
   exact intervals, sources and traditions.
3. A pluggable `AIProvider` renders calm, respectful bilingual explanations grounded strictly in
   that Fact Graph:
   - **Tier 0 (`DeterministicProvider`)**: Always available, 0 MB download, instant offline.
   - **Tier 1 (`LocalModelProvider` / `BrowserPromptApiProvider`)**: Opt-in on-device local AI
     (Chrome Built-in Prompt API, WebGPU WebLLM/ONNX workers, Apple Foundation Models / CoreML,
     Android ExecuTorch / MediaPipe) — personal birth details never leave the device.
   - **Tier 2 (`CloudProvider` contract)**: Optional anonymized explanation gateway that strips
     names and birth dates before leaving the device.
