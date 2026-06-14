## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-06-15 - Centralized Validation Return Pattern and Control Character Protection
**Vulnerability:** Loose input validation in various Supabase functions. Some functions performed manual length checks or trimmed inputs locally, while others relied on centralized validation that didn't return the sanitized values. This created a risk where the original, potentially untrusted or unformatted input (e.g., containing control characters or leading/trailing spaces) could be used in API requests or logging.
**Learning:** Centralized validation should not only throw on invalid input but also return the sanitized (trimmed and validated) value to the caller. This ensures that the caller is forced to use the "clean" version of the data. Adding a global check for ASCII control characters (0-31, 127) across all Riot identifiers provides a simple but effective layer of defense against injection attempts or log-spoofing.
**Prevention:** Implement a 'Validation Return Pattern' where validation utilities return the cleaned object or string. Enforce a 'trust nothing' approach by checking for control characters at the very first entry point of any external-facing function.
