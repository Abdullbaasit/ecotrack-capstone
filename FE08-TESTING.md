# FE-08 — Error states, empty states and edge cases

This archive is the FE-08 continuation of the supplied EcoTrack repository. It preserves the existing dashboard, routes, environmental dataset and station analysis component.

## Implemented in this continuation

- Chat request validation for empty input, malformed JSON and questions over 1,000 characters.
- A visible pending state while the assistant is preparing a response.
- HTTP/network/stream errors displayed in the conversation with a working Retry action.
- A stopped-response state with a retry action.
- Safer cancellation and stale-request handling when a conversation is cleared.
- A lightweight API rate limit: 20 requests per client key per 60 seconds, returning HTTP 429 and `Retry-After`.
- Defensive handling for an empty station dataset and an empty alerts dataset.
- App Router `error.tsx` and `global-error.tsx` recovery boundaries.
- App Router `loading.tsx` skeleton.
- A custom `not-found.tsx` page.
- Small-screen chat spacing, wrapping and accessible labels/live announcements.

## Files changed or added

- Updated `src/components/features/EnvironmentalAssistant.tsx`
- Updated `src/app/api/chat/route.ts`
- Added `src/app/error.tsx`
- Added `src/app/global-error.tsx`
- Added `src/app/loading.tsx`
- Added `src/app/not-found.tsx`

## Local setup (PowerShell)

Extract this archive, then open PowerShell in the extracted `ecotrack-capstone` directory.

```powershell
npm install
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

Open the local URL printed by Next.js and visit `/assistant`.

## FE-08 manual verification

1. **Happy path:** Ask `Give me a water quality summary.` Confirm the complete response streams.
2. **First-run empty state:** Clear the conversation or reload `/assistant`. Confirm suggested questions are shown.
3. **Empty input:** Submit whitespace/empty input. Confirm no chat request is sent and the inline validation notice is shown.
4. **No-results state:** Open the Monitoring Stations page and search for a name such as `zz-no-match`. Confirm the reusable empty state appears with a Clear filters action; use it and confirm stations return. In Alerts, switch views/filters until no alerts match and confirm the relevant empty-state message and reset action.
5. **Bad API payload:** In PowerShell, run:
   ```powershell
   Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/chat -ContentType 'application/json' -Body '{"question":""}'
   ```
   The route should respond with HTTP 400 and a useful error message.
6. **Malformed JSON:** Use a REST client to POST an invalid JSON body to `/api/chat`; expect HTTP 400.
7. **Oversized input:** POST a question longer than 1,000 characters; expect HTTP 413.
8. **Rate limit:** Send 21 requests to `/api/chat` from the same client within 60 seconds; the last request should receive HTTP 429 and a `Retry-After: 60` header. Use a REST client/script rather than manually clicking 21 times.
9. **Network failure and retry:** Keep `/assistant` open, stop the dev server, submit a question, and confirm a recoverable error with Retry. Restart the server and use Retry.
10. **Mid-stream interruption:** Start a long response, then set the browser DevTools Network condition to Offline while it streams. Confirm the partial response is marked interrupted and Retry appears.
11. **Stop generation:** Start a response and press Stop. Confirm the stopped state and Retry response action.
12. **Slow response:** Use DevTools network throttling and confirm the pending indicator is visible before text arrives.
13. **404:** Visit a made-up route such as `/this-page-does-not-exist`; confirm the custom not-found page and home link.
14. **Route/API error injection:** Temporarily add `throw new Error("FE-08 test failure")` inside the chat route response-generation `try` block, before `getEnvironmentalResponse(...)`. Confirm the route responds with HTTP 500 and the chat shows a recoverable error with Retry. Remove the injected throw immediately after testing. Separately, temporarily throw from a page component to confirm the `error.tsx` boundary, then revert it.
15. **Mobile:** Test at 375px and 320px widths. Confirm chat bubbles wrap, the input remains usable and no horizontal page overflow appears. Test Mobile Safari/iOS if available.

## Important limitations to record honestly

- The chat still uses predefined demonstration responses; it is not a live AI model or live sensor connection.
- The rate limiter is intentionally a lightweight in-memory demonstration guard. It resets when the server restarts and is not shared across multiple server instances. For production, use a shared store and a trusted client identity rather than relying on an in-memory map or an untrusted forwarded-IP header.
- This source archive does not include `.git`, `.next` or `node_modules`. Keep your local Git repository and branch; copy the source changes into that working tree rather than replacing your `.git` directory.
- A successful local type-check and lint are not a substitute for the browser sabotage tests or a production build on your own machine.
