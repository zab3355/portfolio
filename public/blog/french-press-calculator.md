It started with a ratio. I make French press coffee most mornings, and I kept doing the same math half awake: 15 grams of coffee per cup of water, so how much water for 45 grams? A text field and a division would have done the job.

It turned into my favorite place to try ideas properly. When the stakes are low and the domain is simple, you can afford to build it the way you would want a real team to build it, and see where the friction actually is.

---

## Angular, the modern way

The frontend is Angular 22 with standalone components, signals and server-side rendering.

- **Signals for derived state.** The input is a signal and everything else, cups, liters and the fill level of the French press illustration, is computed from it. There are no subscriptions to clean up and no chance of the display getting out of sync with the input.
- **Validation as a shared layer.** Every calculator (French press, espresso, matcha, cocktails) uses the same validators, clamping helpers and input guards, so they all reject bad input the same way and new ones start from a tested base.
- **SSR for the first paint.** The pages are rendered on the server, so the calculator shows up immediately instead of after a blank screen, which matters on a phone at 7am.

![The French Press Calculator home page](/blog/images/frenchpress-home.webp)

---

## A real backend for a small app

Signing in with Google lets you save preferences, pick a theme and see your history on a dashboard. Behind that is Spring Boot 4 on Java 21 with PostgreSQL.

A few decisions I would make again on any project:

- **Sessions, not tokens in the browser.** Google sign-in happens on the server with OpenID Connect. The browser only holds a session cookie, and state-changing requests carry a CSRF token.
- **Configuration that fails fast.** The OAuth redirect URI is set per environment and has no default. If it is missing, the API refuses to start. I would rather find that out at deploy time than from a user stuck on a Google error page.
- **One mapping for values that cross the wire.** Drink types, units and themes are enums in Java and strings in JSON and the database. A single wire-value converter handles all three, so a typo can't silently create a fourth kind of espresso.
- **Schema changes as code.** Flyway migrations own the database. Adding first names for the greeting and a saved theme were two small, additive migrations that run on startup.

---

## The bug that taught me the most

Integration tests run against a real Postgres in Docker using Testcontainers. One day CI started failing while everything passed locally.

The cause was test order. One test enables the development profile, which loads sample data into the database. All the test classes shared a single container, so whenever that test happened to run first, the next test's Flyway validation found a migration it didn't know about and refused to start. On my machine the order was different, so it never happened.

The fix was a few lines: give that test its own database. The lesson was bigger. Shared test fixtures are shared state, and shared state eventually turns into a bug that depends on order. Now I reproduce CI failures by forcing the order first, before I touch any code.

---

## Shipping it

The Angular app and the API each build into their own Docker image. GitHub Actions runs formatting, lint, the frontend tests and the full API suite on every pull request, and publishes images on merge. In production everything runs behind Nginx with HTTPS, and only Nginx is reachable from outside.

---

## Why keep building it

Because it is the cheapest possible place to practice doing things right. Every pattern in this app, from signals to server-side sessions to isolated test databases, is one I have since reached for on bigger projects. And the coffee is better.

Try it at [frenchpress.zabrown.com](https://frenchpress.zabrown.com/) or read the code on [GitHub](https://github.com/zab3355/frenchPressCalculator).
