---
name: Groq model deprecation
description: The llama3-70b-8192 model is decommissioned on Groq. Use llama-3.3-70b-versatile instead.
---

## Rule

Use `llama-3.3-70b-versatile` as the default Groq model for chat completions in this project.

**Why:** `llama3-70b-8192` was decommissioned by Groq (confirmed June 2026). It returns a `model_decommissioned` 400 error. The replacement model `llama-3.3-70b-versatile` is available and working as a drop-in replacement.

**How to apply:** Any `groq.chat.completions.create({ model: "..." })` call should use `llama-3.3-70b-versatile`. Check for the decommissioned model string if chat routes are broken.
