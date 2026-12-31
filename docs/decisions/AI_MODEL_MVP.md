# AI model decision — MVP development

**Status:** accepted for development; not a final production model selection.

## Decision

Use `qwen3.5:4b` through the local Ollama runtime as the temporary model for MVP development and early Character Engine / AI Gateway prototyping.

This decision does not approve Qwen 3.5 4B as the production model for release. Re-evaluate the model before production based on Russian-language quality, character consistency, role-play quality, context retention, latency, operating cost, safety, and provider/data policies.

## Local development environment

- OS: Windows
- RAM: 16 GB
- GPU: NVIDIA GeForce GTX 1660, 6 GB VRAM
- Ollama version observed: 0.4.26
- Model: `qwen3.5:4b`
- Observed runtime placement: 100% GPU
- Observed context reported by `ollama ps`: 4096 tokens

The model successfully ran locally and was used for initial conversational tests. Initial results indicate usable Russian-language conversation and a promising character baseline. Context retention was inconsistent, and relationship progression needs explicit application-level control. These tests do not validate a persistent Memory Engine.

## Integration notes

- Keep the model provider behind an AI Gateway / provider adapter. Character, memory, and relationship logic must not depend directly on Ollama-specific APIs.
- Ollama's documented chat endpoint is `POST http://localhost:11434/api/chat`.
- For models supporting thinking controls, Ollama documents a top-level `think: false` request field. Do not put `think` inside `options`.
- Verify model-specific behavior with the installed Ollama version and `/api/show` before relying on it in application code.
- Prefer the chat endpoint for the initial integration and test both non-streaming and streaming behavior.

## Next implementation step

Validate the local Ollama HTTP API from the development machine, then design and implement the smallest AI Gateway adapter that can call Ollama while keeping provider-specific details isolated.

## Evidence and limitations

The GPU placement and 4096 context value were observed in the user's `ollama ps` output. Quality notes are based on informal manual conversations, not a standardized benchmark. No production-quality, safety, load, or long-context evaluation has been completed.
