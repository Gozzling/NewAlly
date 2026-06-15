## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-06-12 - Validation Return Pattern for Sanitized Inputs
**Vulnerability:** Even with centralized validation, call sites might accidentally use the original, unsanitized (untrimmed) input if the validation function only throws on error but doesn't return the cleaned value. This can lead to functional issues or subtle bypasses if downstream APIs are sensitive to whitespace or specific formats.
**Learning:** Forcing validation utilities to return the sanitized string (or object) ensures that the entry point of a function captures and uses the "safe" version of the data. Combining this with a control character check (`hasControlCharacters`) provides a robust first line of defense.
**Prevention:** In centralized validation functions that perform trimming or normalization, always return the resulting value. Call sites must capture this return value and use it for all subsequent logic and API requests.
