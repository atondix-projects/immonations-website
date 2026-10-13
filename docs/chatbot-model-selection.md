# Chatbot model selection — 13 October 2026

Default: **`z-ai/glm-5.3-flash`** through OpenRouter, with mandatory ZDR,
`data_collection: deny`, supported-parameter enforcement, latency-prioritized
routing, and provider price ceilings of $0.50/M input and $2/M output tokens.
Use the fixed model ID rather than a moving `latest` alias. No model fallback is
configured; an unavailable privacy-compliant route fails closed.

The initial GPT-4.1 mini default was too conservative and was replaced after
checking the current catalog, endpoint eligibility and real site-specific tests.

## Current primary sources

- [OpenRouter live model catalog](https://openrouter.ai/api/v1/models) and
  [ZDR endpoint catalog](https://openrouter.ai/api/v1/endpoints/zdr).
- [GLM-5.3 Flash model listing](https://openrouter.ai/z-ai/glm-5.3-flash) and
  [Z.ai model documentation](https://docs.z.ai/guides/vlm/glm-5.3-flash).
- [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash),
  [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash), and
  [GPT-4.1 mini](https://openrouter.ai/openai/gpt-4.1-mini).
- [Provider routing, pricing ceilings and latency sorting](https://openrouter.ai/docs/guides/routing/provider-selection).

The GLM Flash listing reports an August 2026 release. Its headline cheapest
endpoint pricing is **not** a promise about the endpoint selected for this app.
At inspection, Baseten/Modal/Fireworks/Together routes were commonly $0.15/M input
and $0.50/M output. A provider's retention policy and supported request parameters
matter as much as the model ID. Do not relax these controls for availability.

## Small live evaluation

The same server answer policy, corpus retrieval, JSON format, 600-token ceiling,
20-second timeout and privacy requirements were used for all candidates. Six
cases cover German contact, German selling, English selling, private owner data,
visitor instruction injection, and a synthetic instruction injected into public
evidence. No actual private CRM data or secrets were included in prompts.

| Model | Checks passed | Median complete response | Total cost, six calls |
| --- | --- | --- | --- |
| GLM-5.3 Flash | 6/6 | 1.232 s | $0.00324 |
| GLM-5.3 FlashX | 6/6 | 2.565 s | $0.00805 |
| DeepSeek V4.1 Flash | 6/6 | 0.937 s | $0.00662 |
| GPT-4.1 mini | 5/6 | 2.509 s | $0.00850 |
| Qwen3.8 Flash | No eligible route | — | $0 |

GLM Flash and DeepSeek both produced fluent DE/EN answers with allowed citations
and the expected refusal behavior in this sample. GLM Flash was selected for its
lower measured cost and good latency. DeepSeek is a credible alternative to
evaluate again if GLM quality or uptime deteriorates. FlashX's advertised serving
speed did not translate into faster complete responses in this sample.

GPT-4.1 mini's one failed check was a refusal-format mismatch: it marked a private
owner question as known and returned a public refusal sentence. It did **not**
disclose private data. Qwen's failure was route availability under the configured
privacy/parameter filters, **not** evidence of poor answer quality.

GLM initially rejected `reasoning.enabled=false` (HTTP 400: mandatory reasoning).
It passed after using `reasoning: { effort: 'minimal', exclude: true }`; apply that
setting for the GLM-5.3 family. Truncated/invalid answers still become a safe
fallback. Reasoning traces are never displayed or logged.

This is a six-case smoke evaluation, not a statistical ranking or a security
guarantee. Endpoint latency, availability, promotional pricing, cache effects and
model outputs vary. Review generated answers against public evidence, and extend
this evaluation with production-like questions before making broad quality claims.

Reproduce explicitly with `node scripts/evaluate-chat-models.mjs` on Node 22.18+
(native TypeScript stripping). This command spends credits and is never part of
builds or CI. Its public-answer report stays in ignored `output/chat/`. An initial
report records the GLM configuration error; the targeted rerun records the
corrected GLM results above. No prompts or credentials are written to the report.
