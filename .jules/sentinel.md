## 2026-05-12 - Centralized Input Validation for Riot API Proxy
**Vulnerability:** Insufficient input validation in Supabase Edge Functions. Parameters like `region`, `puuid`, and `gameName` were used directly in URL construction or API calls with only basic existence checks. This posed a risk of SSRF or path traversal if the `region` parameter was maliciously crafted (e.g., `../`).
**Learning:** Even though the `region` is appended to a known Riot domain, whitelisting is a more robust defense-in-depth strategy than relying on URL concatenation safety. Many functions shared similar validation needs, making a centralized utility in a shared module the most maintainable approach.
**Prevention:** Always use a whitelist for parameters that influence URL construction or external requests. Enforce length and format constraints (e.g., regex for PUUIDs) at the entry point of the server-side function.

## 2026-05-13 - Extended Centralized Validation for Match IDs
**Vulnerability:** Missing validation for Match IDs in proxy functions. Malformed match IDs could potentially be used for path traversal or internal API probing if passed unsanitized to the Riot API regional endpoints.
**Learning:** Shared validation logic should be as granular as possible. Centralizing `validateMatchId` alongside `validatePuuid` and `validateRegion` ensures consistent safety across all match-related edge functions.
**Prevention:** Always validate all parameters influencing downstream API requests, even if they are intermediary results (like match IDs returned from another API call), to maintain defense-in-depth.

## 2026-05-14 - Centralized Control Character and Numeric Validation
**Vulnerability:** Risk of control character injection and malformed numeric parameters in Supabase Edge Functions. Unsanitized strings could lead to log injection or unexpected API behavior, while unvalidated numeric inputs (count/offset) could cause DoS or logic errors.
**Learning:** Validation functions should return the sanitized/trimmed value to the caller. This ensures that the original untrimmed input is never accidentally used in subsequent logic. Checking for control characters MUST be done before trimming to catch characters like \n or \r that might otherwise be removed or overlooked.
**Prevention:** Use a centralized validation layer that enforces strict regex for non-printable characters and range-clamping for numeric inputs. Always return the "known good" value from validation utilities.
