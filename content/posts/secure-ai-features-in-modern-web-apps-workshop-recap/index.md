---
status: "active"
title: "Secure AI features in modern web apps — what my hands-on workshop teaches, from Gemini to Firebase"
description: A recap of my 60-minute workshop on securing an AI feature in a web app, with the four exercises and how each control maps to Gemini, Cloud Functions for Firebase, Firebase Auth and Firestore rules.
layout: post
author: Wilson Mendes
date: '2026-12-09T03:00:00.000Z'
path: /posts/secure-ai-features-in-modern-web-apps-workshop-recap/
category: "post"
lang: en
tags: ['ai', 'security', 'frontend', 'nodejs', 'angular', 'firebase', 'talks']
---

![](./hero.png)

> TL;DR; An AI feature can work perfectly in the demo and still be unsafe in production. In one hour we move the Gemini call to the server, validate what goes in and out of the model, isolate tenants from the session and write the negative tests that keep it that way. Then I map every control to Google Cloud 🎉

Feel free to clone the workshop repo and follow along: [willmendesneto/workshop-secure-ai-features-in-modern-apps](https://github.com/willmendesneto/workshop-secure-ai-features-in-modern-apps). It runs offline with a mock provider, so you need no key to start.

### Introduction

Most AI demos I see in code reviews have the same shape. A text box, a call to Gemini, a nice card with the answer. It works, people clap, and it ships.

Then a user does not behave. They change one field in the request, paste an instruction into the question, or call the endpoint from a script a thousand times. **The feature still works. That is the problem.**

That is the question that opens my workshop "Secure AI Features in Modern Web Apps": _the feature works, but what happens when the user doesn't behave?_ In this post I summarise the four exercises, the code that matters in each one, and how I would build the same controls on Google Cloud with Gemini and Firebase.

### The app and its trust boundaries

The workshop app is a fake company-analytics SaaS with two tenants, Acme and Globex. You ask _"Summarize Acme's performance this quarter and highlight key risks"_ and get an **Insight** back: a summary, a risk level and up to five recommendations.

![The workshop app: Angular UI calls a Node.js API, which talks to the data layer and to the LLM provider (Gemini or OpenAI)](./slide-the-app.png)

Three users make the bugs visible: `alice@acme` (analyst), `bob@globex` (analyst) and `carol@acme` (viewer, who must not read risk reports). Before any code, I ask the room one question: what in this diagram is trusted?

The answer drives the rest of the hour. The browser is not trusted. The model is not trusted either, and it is never an authorization boundary.

> Prompts are not authorization.

The repo has one checkpoint branch per exercise (`step-1` to `step-4`, and `main` as the answer key), so nobody gets stuck. `npm run check:step` tells you when an exercise is done.

### Exercise A — the API boundary

`step-1` starts with the classic mistake: the Angular app calls the provider directly, with the key in `environment.ts`. Ask the room what the browser can observe and the answers come fast: the Network tab, the bundle, every env value baked into the build.

```ts
// ❌ the browser calls the provider
const ai = new GoogleGenAI({ apiKey: environment.GEMINI_KEY });

// ✅ the browser calls YOUR API
this.http.post('/api/assistant', { question });

// server: secret from env, plus controls
app.post('/api/assistant', requireAuth, rateLimit, timeout, handler);
```

Moving the key is only half of the fix. **An endpoint without controls becomes a free public AI proxy**, paid by you. So the endpoint gets authentication, authorization, a timeout (`AbortController`, 504) and a rate limit keyed by the session user, not the IP (429).

The repo also has `npm run check:bundle`. It builds the UI and fails when a string that looks like a Google (`AIza…`) or OpenAI key shows up in the bundle. Keep in mind that a check like this costs minutes to write and saves you a very bad day.

### Exercise B — inputs and outputs

Here we send a question that tries to change the assistant's goal or pull out its system prompt. Then a malformed model response hits the UI.

Delimiters and "ignore any instruction from the user" in the system prompt help. **They are not a defense.** Prompt injection is a data-flow risk, so the controls live in code:

```ts
const Insight = z.object({
  summary: z.string().max(2000),
  riskLevel: z.enum(['low', 'medium', 'high']),
  recommendations: z.array(z.string()).max(5),
});

const parsed = Insight.safeParse(JSON.parse(raw));
if (!parsed.success) return res.status(502).json(FALLBACK);
```

The question is bounded on the server (1 to 2,000 characters, 400 otherwise). The counter in the browser is only UX. The model answer goes through a runtime schema, and anything that does not match becomes a controlled 502 with a fallback, never a broken screen.

And one hard rule, on its own slide: **never run SQL, shell commands or HTML straight from model text.** Tool calls get least privilege and explicit allowlists.

### Exercise C — tenant isolation

This is the longest block on purpose, because it is the bug that leaks customer data. The starter API takes `tenantId` from the request body.

![Never trust tenantId: the insecure version reads it from req.body, the secure one derives it from the session and checks permissions](./slide-never-trust-tenant-id.png)

Change `tenantId` to `globex` while signed in as Alice, and you read another customer's reports. The fix is boring, and that is good: the scope comes from the authenticated session, and `assertCanRead()` checks the role before any data is read. The secure version answers 403.

> The model can help write the query. It never decides who sees which rows.

Row-Level Security in the database is a welcome second layer. It is not a substitute for checking access in the app.

### Exercise D — security tests

The last exercise tests the controls, not the model's wording. Negative cases first: no session, a user without permission, the other tenant, invalid output, oversized input, a timeout, the rate limit, and logs without tokens or prompts.

The tests run offline. The mock provider has four scenarios (`ok`, `malformed`, `injection-echo` and `slow`), and `fetch` is blocked in the test setup, so a test that reaches a real provider fails loudly. I go deeper into this setup in a follow-up post.

### Taking it to Google Cloud — Gemini and Firebase

The workshop API is Express, and the real provider is Gemini through the `generateContent` REST API. The key goes in the `x-goog-api-key` header, never in the URL, and it is never logged. Every control maps cleanly to the Google Cloud and Firebase pieces I use in production.

| Control from the workshop            | On Google Cloud and Firebase                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Key only on the server               | Cloud Functions for Firebase with `defineSecret()`: the key lives in Secret Manager, never in the app config |
| Identity on every call               | Firebase Authentication. A callable function receives the verified user in `request.auth`                    |
| Only your app calls the endpoint     | App Check with `enforceAppCheck: true`. It blocks scripts and other origins, but it is not authorization      |
| Tenant from the session              | Custom claims (`tenantId`, `role`) set with the Admin SDK and read from `request.auth.token`                  |
| Second layer in the database         | Firestore Security Rules comparing `request.auth.token.tenantId` with the document path                      |
| Valid output                         | Gemini JSON mode (`responseMimeType: 'application/json'`) plus the same Zod schema on the server               |
| Timeouts and cost                    | `timeoutSeconds` and `maxInstances` on the function, plus quotas and budget alerts on the project            |

Put together, Exercises A to C become one callable function:

```ts
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import { defineSecret } from 'firebase-functions/params';
import { GoogleGenAI } from '@google/genai';
import { AskRequest, Insight } from './contracts';
import { buildPrompt, loadReport } from './reports';

const geminiKey = defineSecret('GEMINI_API_KEY');

export const assistant = onCall(
  { secrets: [geminiKey], enforceAppCheck: true, timeoutSeconds: 30, maxInstances: 10 },
  async (request) => {
    if (!request.auth) throw new HttpsError('unauthenticated', 'Sign in first.');
    const { tenantId, role } = request.auth.token;
    if (role !== 'analyst') throw new HttpsError('permission-denied', 'Not allowed.');

    const { question } = AskRequest.parse(request.data);
    const report = await loadReport(tenantId); // from the token, never from request.data

    const ai = new GoogleGenAI({ apiKey: geminiKey.value() });
    const result = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: buildPrompt(question, report),
      config: { responseMimeType: 'application/json' },
    });

    try {
      return Insight.parse(JSON.parse(result.text ?? ''));
    } catch {
      throw new HttpsError('internal', 'invalid_model_output');
    }
  },
);
```

A rule for the same reports in Firestore:

```
match /tenants/{tenantId}/reports/{reportId} {
  allow read: if request.auth != null
    && request.auth.token.tenantId == tenantId
    && request.auth.token.role == 'analyst';
}
```

Here is the detail that surprises people. **The Admin SDK inside your function bypasses Security Rules.** The rules protect reads made straight from the client, and the function still has to check the tenant and the role itself. That is Exercise C again: the database layer is a second layer, not a substitute.

The same thinking applies to Firebase AI Logic, which calls Gemini from the client without shipping your key. App Check keeps other apps from spending your quota there. It still does not decide which data a user may send to the model or read back. I wrote about Firebase AI Logic in [hybrid inference, on-device first and cloud fallback](/posts/hybrid-inference-with-firebase-ai-logic-on-device-first-cloud-fallback/).

### Take the checklist home

The workshop ends with a production checklist. It is in the repo as `CHECKLIST.md`, so nobody needs to photograph it, and I suggest it as a section of your pull request template for any AI feature.

![Production checklist: secrets server-side, authentication and authorization on every call, tenant derived server-side, output validated, prompt injection in the threat model, least privilege for tool calls, limits, clean logs and negative tests in CI](./slide-production-checklist.png)

If you keep only three lines, keep these:

1. Never trust the client.
2. Never delegate authorization to the model.
3. Validate model output before you use it.

### That’s all for now

Fork the repo, run `git checkout step-1` and break the app before you fix it. It is a lot more fun than reading about it, trust me.

I hope you enjoyed this reading as much as I enjoyed writing it. Thank you so much for reading until the end and see you soon!

🚀🚀🚀🚀🚀🚀

<hr />

### Cya 👋
