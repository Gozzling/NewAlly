## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Control Character Protection & Return-to-Sanitize Pattern
**Vulnerability:** Edge functions were susceptible to control character injection in parameters like `puuid`, `matchId`, or `gameName`. While `trim()` removes whitespace, it doesn't always handle non-printable control characters (\x00-\x1F, \x7F) that might be interpreted maliciously by downstream services or influence URL construction. Furthermore, some call sites were not using the sanitized output of validation functions, leading to potential bypasses of the `trim()` logic.
**Learning:** Validation should occur as early as possible and MUST be the source of truth for the data used in the rest of the function. Control character checks provide a critical layer of defense-in-depth against subtle injection attacks.
**Prevention:** Implement a `hasControlCharacters` check before any trimming or further processing. Centralized validation utilities must return the sanitized (cleaned/trimmed) value, and call sites must be updated to capture and use these returned values exclusively.
