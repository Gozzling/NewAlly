## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Control Character Protection and Capture Pattern
**Vulnerability:** Insufficient sanitization of user-provided identifiers (Riot IDs, PUUIDs, Match IDs). While basic length checks existed, control character injection (`[\x00-\x1F\x7F]`) was not prevented. Furthermore, a "validate-only" pattern in shared utilities meant that callers often continued using the original untrimmed input even after successful validation.
**Learning:** String validation utilities must return the sanitized (trimmed and verified) value. This forces callers to explicitly capture and use the clean data, preventing functional regressions and ensuring that only strictly validated strings reach downstream Riot API endpoints.
**Prevention:** Implement a "Validate and Return" pattern for all input validation utilities. Always check for control characters *before* any string manipulation (like trimming) to ensure malicious whitespace-like characters are caught.
