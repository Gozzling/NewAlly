## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Defense-in-Depth for Riot API Parameters
**Vulnerability:** Weak input validation for summoner names and numeric parameters (`count`, `offset`). Summoner names were only checked for length after trimming, allowing potential control character injection or obfuscation. Numeric parameters were manually parsed with inconsistent range clamping.
**Learning:** Performing security checks (like regex for control characters) *before* trimming whitespace is crucial to catch non-printable characters that might otherwise be ignored or misinterpreted by downstream systems. Centralizing numeric parsing with default values and strict clamping prevents DoS (via large `count`) and logic errors (via negative `offset`).
**Prevention:** Implement centralized validation utilities that return sanitized (trimmed/clamped) values. Always perform negative-pattern checks (like blacklisting control characters `[\x00-\x1F\x7F]`) before data sanitization (trimming) to ensure the integrity of the input.
