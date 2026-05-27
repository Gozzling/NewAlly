## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Standardized API Security Headers and Input Sanitization
**Vulnerability:** Missing standard security headers in API responses and insufficient sanitization of user-provided strings against control characters. Control characters like `\n` or `\x00` could be used to manipulate log output or bypass certain string-matching logic.
**Learning:** API-only responses should explicitly disable browser features like MIME-type sniffing and framing to minimize the attack surface. Validating for control characters *before* trimming whitespace is critical, as trimming might hide certain injection attempts while leaving others intact.
**Prevention:** Enforce `X-Content-Type-Options`, `X-Frame-Options`, and a restrictive `Content-Security-Policy` in a centralized `jsonResponse` utility. Use a reusable `validateSummonerName` (or similar) pattern that checks for control characters using `[\x00-\x1F\x7F]` at the entry point of all edge functions.
