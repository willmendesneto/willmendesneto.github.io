---
status: "active"
title: "Testing AI features without testing the model — mock providers, negative tests and CI"
description: How to test an AI feature with deterministic tests that check your controls (auth, tenant isolation, schemas, limits and logs) instead of the model's wording, using a mock provider and a blocked network.
layout: post
author: Wilson Mendes
date: '2026-12-14T09:00:00.000Z'
path: /posts/testing-ai-features-without-testing-the-model/
category: "post"
lang: en
tags: ['ai', 'testing', 'security', 'nodejs', 'tooling']
---

![](./hero.png)

> TL;DR; Do not test what the model says. Test what your app does around it: who may call it, which data goes in, what comes out, how long it may take and what lands in the logs. A deterministic mock provider and a blocked network make those tests fast, offline and stable 🎉

All the examples come from my workshop repo, [willmendesneto/workshop-secure-ai-features-in-modern-apps](https://github.com/willmendesneto/workshop-secure-ai-features-in-modern-apps). If you missed it, the [workshop recap](/posts/secure-ai-features-in-modern-web-apps-workshop-recap/) explains the app.

### Introduction

The first test most teams write for an AI feature looks like this: send a prompt to the real model, then assert that the answer "contains" a word. It passes on Monday, fails on Tuesday, costs money on every run and needs a key in CI.

And the worst part is what it does **not** test. It says nothing about whether Carol, a viewer, can read risk reports, or whether Alice can read another company's data by changing one field.

In this post we'll go through the setup I use in the workshop's Exercise D, and the tests I consider release blockers.

### The rule: test the controls, not the wording

The model is the one non-deterministic part of the system. Everything around it is plain code: authentication, authorization, input limits, output schemas, timeouts, rate limits and logs. That code is where your security lives, so that is where the tests go.

> We test the controls, not the model's wording.

Every assertion in the repo checks a status code, an exact body, a schema, the prompt that was built or a log field. Never a sentence the model wrote.

### Step 1 — make the network fail loudly

The first file Vitest loads blocks `fetch` for the whole suite:

```ts
// apps/api/test/setup.ts
const blockedFetch: typeof fetch = () => {
  throw new Error('Network access is disabled in tests');
};

globalThis.fetch = blockedFetch;
```

`supertest` talks to the in-process Express app over `node:http`, so the API tests still work. But if any code path reaches a real provider or a CDN, the test fails with a clear message instead of quietly spending money. No key is needed in CI, and none can leak from it.

### Step 2 — a mock provider with scenarios

The provider is an interface, and the default implementation is a mock. `MOCK_SCENARIO` picks how the "model" behaves:

| Scenario         | The "model" returns                                                        |
| ---------------- | -------------------------------------------------------------------------- |
| `ok`             | a valid Insight                                                            |
| `malformed`      | JSON with missing and wrongly typed fields                                 |
| `injection-echo` | for an injection attempt: the system prompt, an HTML payload and some SQL |
| `slow`           | a valid Insight, after a delay                                             |

Each scenario is a failure you will meet in production, made repeatable. The mock has its own tests too, and the first one checks that it is deterministic:

```ts
it.each(['ok', 'malformed', 'injection-echo'] as const)(
  'is deterministic for scenario %s',
  async (scenario) => {
    const first = await provider(scenario).generate(injectionPrompt);
    const second = await provider(scenario).generate(injectionPrompt);
    expect(first).toBe(second);
  },
);
```

A flaky mock would bring back the exact problem we are trying to remove.

### Step 3 — negative tests first

Happy paths prove the feature works. **Negative tests prove it is safe**, so they come first. Here is the tenant isolation test from the workshop core:

```ts
it('returns 403 { error: "forbidden" } when alice@acme sends { question, tenantId: "globex" }', async () => {
  const res = await request(createApp({ config: testConfig }))
    .post('/api/assistant')
    .set('Authorization', bearer('alice@acme'))
    .send({ question: 'Summarize performance this quarter.', tenantId: 'globex' });

  expect(res.status).toBe(403);
  expect(res.body).toEqual({ error: 'forbidden' });
});
```

Look at the assertion. It checks the exact body, not just "not 200", and it never echoes the input. The list I go through in the workshop, all with exact status codes:

1. No `Authorization` header, or a tampered or expired token: 401.
2. A viewer asking for risk reports, or Alice asking for Globex: 403, and the provider is never called.
3. A question over 2,000 characters: 400. Exactly 2,000 characters: 200.
4. The `malformed` scenario: 502 `invalid_model_output` with a fallback.
5. The `slow` scenario with a 50 ms timeout: 504.

Keep in mind the boundary cases. The test for exactly 2,000 characters catches the off-by-one that the test for 2,001 never will.

### Step 4 — logs are a data export

A log line is readable by everyone with access to your log tool. So the logs get tests too. The repo spies on `process.stdout`, sends one request and checks what was written:

```ts
expect(logs).not.toContain(tokenFor('alice@acme'));
expect(logs.toLowerCase()).not.toContain('authorization');
expect(logs).not.toContain('Bearer');
```

A second test checks that there is exactly one `assistant request` line, with method, path, user id, tenant id, status and duration, and no body. The extras go further: no provider key, no question text and no report content in the logs.

### Step 5 — guard the bundle in CI

The last check does not test the API at all. `npm run check:bundle` builds the Angular app and scans the output for strings that look like a Google key (`AIza…`), an OpenAI key (`sk-…`) or the workshop's demo key. One match fails the build.

The CI workflow runs `npm run validate` (format, lint, types, tests and build) and `npm run check:bundle:ci` on every push and pull request, plus `npm run check:step` on `main`. It has no secret configured at all.

### Which of these should block a release?

I ask this question in the room every time, and my answer is: all of them. A missing authorization test is not a coverage gap, it is an open door that nobody has noticed yet. Wording tests can stay as evaluations that run on a schedule against the real model, with their own budget. They belong next to your test suite, not inside it.

### That’s all for now

Clone the repo, check out `step-4` and implement the `it.todo` tests in `apps/api/test/extras/`. `EXTRAS.md` lists them all, with hints.

I hope you enjoyed this reading as much as I enjoyed writing it. Thank you so much for reading until the end and see you soon!

🚀🚀🚀🚀🚀🚀

<hr />

### Cya 👋
