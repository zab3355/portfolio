Every recipe site I use has the same problem. The recipe is in there somewhere, under a life story, three ad slots and a pop-up asking me to subscribe. I wanted to type the name of a dish and get the recipe. Nothing else.

That is Mise. You type "shakshuka" and get ingredients, method, cook time, difficulty, vegan and gluten-free versions where they make sense, quantities that scale with your table, and a real photo of the food. It also gave me an excuse to answer a question I care about professionally: what does it take to make an LLM a dependable part of a product, not a demo?

---

## The model is just another upstream you don't control

The mindset that made this work was simple: treat the LLM like a third-party API with a bad SLA. It is fast and useful, but it will sometimes hand you something that is almost right, and "almost right" is what breaks a UI.

So the contract lives in code, not in the prompt:

- **Structured outputs.** The request to Groq includes a JSON schema for the recipe, so the model is constrained to that shape instead of being asked nicely.
- **Validate anyway.** Every response goes through a Zod schema on the server. Structured output narrows the failure modes, it doesn't remove them.
- **Retry once, then fail clearly.** If the output is malformed or breaks the schema, the server retries a single time. Anything else fails fast with a clean error. No retry loops burning quota.
- **Validate on the client too.** The frontend parses the API response with its own Zod schema. If the two ever drift, I find out in a test, not in production.

The payoff is that the React code never has to be defensive about the recipe. If it rendered, it is well-formed.

![A recipe in Mise](/blog/images/mise-recipe.webp)

---

## Cost is a feature

Every call to the model and to Unsplash costs something, so the cheapest request is the one you never make.

- Recipes and photo lookups go through a small TTL cache with a 24 hour lifetime and a bounded size, so popular dishes come back instantly and memory can't grow forever.
- Requests are rate limited per client before they reach anything paid.
- Changing servings or switching between classic and vegan happens entirely on the client. Scaling is a pure function over the ingredient list, which also makes it trivial to test.

On the frontend, the recipe hook cancels the in-flight request with an `AbortController` when you search again, so a slow response can never overwrite a newer one. Dish photos are cached by prompt, so moving back and forth never refetches.

---

## Design is part of the engineering

The first version looked like every AI product right now: soft gradients, a sparkle icon, rounded everything. It worked, and it looked generated.

I rebuilt it as a food magazine. Condensed headline type, heavy black rules, one red accent, and the photography doing the work. Technically, that meant moving every visual decision into the MUI theme: custom typography variants, palette tokens and a handful of styled primitives, instead of one-off inline styles scattered through components. The redesign ended up being a refactor that deleted more code than it added.

---

## Shipping it

Both services are TypeScript end to end: React 19 and Vite on the front, Express 5 on the back. Each ships as its own non-root Docker image, built and published by GitHub Actions after lint, build, tests and a dependency audit pass. Configuration is parsed and typed at startup, so a missing setting fails the deploy, not a user's request. In production it runs behind Nginx with HTTPS and strict security headers.

---

## What I'd tell another team

If you are putting an LLM behind a feature, the interesting work isn't the prompt. It is the boundary around it: a schema the model has to satisfy, validation you don't skip because "it usually works", a retry budget, caching and rate limits that keep the bill predictable, and a UI that only ever sees data it can trust.

Mise is live at [mise.zabrown.com](https://mise.zabrown.com/) and the code is on [GitHub](https://github.com/zab3355/mise).
