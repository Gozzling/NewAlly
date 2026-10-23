## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Defense-in-Depth for API Responses and Input Hardening
**Vulnerability:** Lack of security headers in API responses and potential for control character injection in player identifiers. While the application was not directly vulnerable to XSS or Clickjacking, the absence of `X-Frame-Options` and `Content-Security-Policy` lacked defensive depth.
**Learning:** Security headers like `X-Content-Type-Options: nosniff` and `Content-Security-Policy` provide a critical safety net for edge functions returning JSON data. Furthermore, explicitly blocking control characters `[\x00-\x1F\x7F]` in all user-provided identifiers (PUUIDs, Match IDs, Riot IDs) prevents subtle injection attacks that might bypass standard regex whitelists.
**Prevention:** Enforce a strict security header policy for all centralized API response utilities. Combine regex whitelisting with explicit blacklisting of control characters for all user-controllable input strings used in backend logic or URL construction.
