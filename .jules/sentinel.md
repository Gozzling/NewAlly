## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-06-12 - Validation Return Pattern and Control Character Protection
**Vulnerability:** Security gap where input validation utilities in `_shared/riot.ts` were `void` functions, performing checks but not returning sanitized results. This allowed untrimmed or potentially manipulated inputs (like those with hidden control characters) to be used in Riot API URL construction.
**Learning:** Validation utilities should follow a "Validation Return Pattern" where they return the sanitized/trimmed value to the caller. This forces developers to use the safe, cleaned version of the input rather than the raw request body. Additionally, non-printable control characters (regex `/[\x00-\x1F\x7F]/`) must be explicitly blocked at the edge to prevent URI manipulation or log injection.
**Prevention:** Ensure validation functions always return sanitized results. Implement centralized `hasControlCharacters` checks for all user-provided strings used in API requests.
