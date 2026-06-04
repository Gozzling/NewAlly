## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Centralized Control Character Protection and Security Headers
**Vulnerability:** Potential for control character injection and clickjacking/MIME-sniffing. Input parameters like summoner names and Riot IDs were not explicitly checked for control characters `[\x00-\x1F\x7F]`. API responses lacked security headers to prevent browser-side misinterpretation.
**Learning:** Centralizing validation logic for common parameters (name, count, offset) ensures consistent security across all edge functions. Adding security headers at the utility level (like `jsonResponse`) provides a baseline layer of defense-in-depth for all API interactions.
**Prevention:** Implement explicit control character blocks in all user input validation. Enforce strict security headers (CSP, X-Frame-Options, X-Content-Type-Options) on all JSON responses to mitigate client-side risks.
