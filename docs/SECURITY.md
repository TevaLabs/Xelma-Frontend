# Frontend security notes: JWT storage and XSS

This documents the current auth-token storage choice, what it means for XSS
exposure, and the coding rules that keep that exposure contained. It
describes what the code actually does today, not an aspirational target —
see "Known gap" below for a place where the rules aren't yet followed.

## Why the JWT lives in `localStorage`, not an httpOnly cookie

`useAuthStore` (`src/store/useAuthStore.ts`) persists the session JWT under
the `xelma_jwt` key via Zustand's `persist` middleware, and `src/lib/api.ts`
reads it back out to set `Authorization: Bearer <jwt>` on authenticated
requests (`src/lib/api.ts`, around where `useAuthStore.getState()` is read
before building request headers).

This is a `localStorage`-token setup, not an httpOnly-cookie one, because:

- The API and frontend are on different origins in some deployments, and a
  `Bearer` header travels with an explicit `fetch` call regardless of
  cookie/CORS configuration, whereas an httpOnly cookie needs matching
  `SameSite`/`credentials` setup on both sides to work cross-origin.
- The wallet-auth flow (Freighter `signMessage` → challenge/response) issues
  the token to the frontend directly; there's no server-rendered page to set
  a `Set-Cookie` header from during that exchange.

## What this costs: the residual XSS risk

A token in `localStorage` is readable by **any JavaScript that runs on the
page**, including an attacker's script injected through an XSS
vulnerability elsewhere in the app. An httpOnly cookie is not readable from
JavaScript at all, so it survives an XSS bug that a `localStorage` token
does not. In short: **this app's auth security is only as strong as its XSS
surface.** A single unescaped render of attacker-controlled content can
turn into full session theft, not just a cosmetic bug.

This is a real, not theoretical, constraint — not a claim that the current
setup is unsafe in the abstract, but a reason the rules below are rules and
not suggestions.

## Rules that keep the XSS surface closed

1. **No `dangerouslySetInnerHTML` on anything derived from user- or
   server-controlled input**, unless the HTML has gone through an actual
   sanitizer (e.g. DOMPurify) immediately before the render, not just a
   partial escape of one substring. React's default JSX text/attribute
   interpolation already escapes everything; `dangerouslySetInnerHTML` is
   the one place that protection is opted out of.
2. **Sanitize/validate URLs before using them as `href`, `src`, or in a
   redirect** — reject anything outside an explicit allow-list of schemes
   (`http:`/`https:`; no `javascript:`, `data:`, or `vbscript:`). Building a
   URL with `new URL(...)` and checking `.protocol` against an allow-list
   (rather than a regex on the raw string) avoids scheme-smuggling tricks.
3. **CSP**: there's no `Content-Security-Policy` header or meta tag in this
   app yet. Adding one (even a starting `default-src 'self'`) would reduce
   the blast radius of exactly the kind of bug these rules exist to avoid,
   by blocking inline scripts and unapproved origins even if one slips
   through review. Tracked as follow-up work, not yet done.

### Known gap

`src/components/ChatSidebar.tsx` renders chat message content through
`linkifyText()` (`src/utils/linkify.ts`) into `dangerouslySetInnerHTML`.
`linkifyText` escapes the URL substrings it turns into `<a>` tags, but it
does **not** escape the rest of `message.content` — any HTML outside what
the URL regex matches is passed straight into `innerHTML` unescaped. That
violates rule 1 above and is a real stored/reflected-XSS vector if chat
message content can ever come from another user or an untrusted source
rather than only the local client. Documented here per this issue's
acceptance criteria ("no false claims of invulnerability") rather than
fixed, since it's out of scope for this change — see the issue tracker for
the follow-up to sanitize `ChatSidebar`'s render path (e.g. escape the
non-URL segments, or switch to a proper sanitizer instead of hand-rolled
regex escaping).

## Future direction: httpOnly cookies

If/when the API and frontend are consolidated onto a setup where a
`Set-Cookie` response can reach the frontend's origin (same-site deploy, or
a BFF/proxy that can set cookies on the frontend's behalf), moving the
session token to an httpOnly, `Secure`, `SameSite=Strict`/`Lax` cookie
removes the XSS-readable-token risk entirely at the browser level. That
migration is not scheduled; this note exists so it isn't forgotten, and so
a future PR doing it can point back to the actual reason (XSS blast radius,
not a style preference).
