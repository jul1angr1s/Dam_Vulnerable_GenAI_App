# Login Form Security Gap Analysis

**Target:** CyberSec Bank vulnerable login form  
**Form elements:** `main.bank-container > div.bank-grid > div.bank-form > form` with `#username` and `#password`  
**Backend:** [vulnerable-app/app.py](../vulnerable-app/app.py) — Flask, SQLite, raw SQL

---

## 1. Input Validation and Sanitization

### 1.1 Client-side

The login form uses only minimal HTML attributes:

- **Username:** `type="text"`, `id="username"`, `name="username"`, `required`, `placeholder="Enter your username"`. Class: `bank-input`.
- **Password:** `type="password"`, `id="password"`, `name="password"`, `required`, `placeholder="Enter your password"`. Class: `bank-input`.

**Gaps:**

- No `maxlength` on either field, allowing arbitrarily long input (potential DoS or buffer issues).
- No `pattern` or `inputmode` to suggest or constrain format.
- No client-side validation script (e.g. length, character set).
- No sanitization of input before submission.

**Conclusion:** Client-side controls are minimal and provide no meaningful protection against injection or abuse; they only enforce non-empty submission via `required`.

### 1.2 Server-side (current)

In `app.py` (lines 264–266):

```python
username = request.form['username']
password = request.form['password']
```

- No length limits.
- No allowlist or validation of character set (e.g. alphanumeric, limited symbols).
- No trimming or normalization beyond what the framework does.
- Values are used directly in an f-string SQL query (line 271) and in session/templates without output encoding guarantees for reflected content.

**Gap:** Server-side lacks validation, length limits, parameterized queries, and consistent output encoding. This enables SQL injection (via username), oversized input handling issues, and potential XSS if reflected values are not escaped.

---

## 2. SQL Injection (SQLi) Exposure

### 2.1 Current implementation

Line 271 builds the login query as:

```python
query = f"SELECT id, username, is_admin FROM users WHERE username = '{username}' AND password = '{hashlib.md5(password.encode()).hexdigest()}'"
```

- **Username:** Inserted directly into the query string. Any quote or comment in `username` can break out of the string literal and alter query logic. Classic payloads (e.g. `' OR '1'='1`, `admin'--`) allow authentication bypass or privilege escalation.
- **Password:** Hashed with MD5 before concatenation. The value concatenated is a fixed-length hex string, so SQLi via the password field is not feasible in the same way; the primary vector is the username.

### 2.2 Form field attributes and SQLi

The HTML attributes present on the fields (`required`, `type`, `placeholder`, `id`, `name`, `class`) do **not** restrict or sanitize the *value* sent to the server. They do not mitigate SQLi.

**Gap:** The form’s HTML/attributes provide no protection against SQL injection. Mitigation must be entirely server-side: parameterized queries (e.g. `cursor.execute('SELECT ... WHERE username = ? AND password = ?', (username, password_hash))`) plus strict input validation and length limits.

---

## 3. Broken Authentication Risks

### 3.1 Autocomplete

- Neither the username nor the password input has `autocomplete="off"` (or `autocomplete="username"` / `autocomplete="current-password"` for controlled behavior).
- **Risk:** Browsers may cache or suggest credentials on shared or kiosk devices, increasing exposure if the device is compromised.

### 3.2 Rate limiting and lockout

- The vulnerable app does not implement login rate limiting or account lockout.
- **Risk:** Brute-force and credential-stuffing attacks are feasible; an attacker can try many passwords and usernames without restriction.

### 3.3 Multi-factor authentication (MFA)

- No MFA or second-factor option in the form or backend.
- **Risk:** Compromise of a single factor (password, or session) is sufficient to take over the account.

### 3.4 Password storage and hashing

- Passwords are hashed with MD5 (lines 271, 388). MD5 is cryptographically broken and unsuitable for password storage.
- **OWASP:** Aligns with A02:2021 (Cryptographic Failures) and A07:2021 (Identification and Authentication Failures).

### 3.5 Session secret

- `app.secret_key` is hardcoded and weak (line 35).
- **Risk:** Session cookies may be forged or tampered with if the secret is exposed or guessed, undermining authentication and access control.

---

## 4. OWASP Top 10 Mapping

| Category | Applicability | Severity |
|----------|----------------|----------|
| **A03:2021 – Injection** | SQL injection in login (username) allows authentication bypass and potential privilege escalation. | **Critical** |
| **A07:2021 – Identification and Authentication Failures** | Weak password hashing (MD5), no rate limiting, no MFA, optional autocomplete on sensitive fields. | **High** |
| **A02:2021 – Cryptographic Failures** | MD5 used for password storage. | **High** |
| **A05:2021 – Security Misconfiguration** | Debug output (e.g. `print` of SQL query), hardcoded secret key. | **Medium** |
| **A01:2021 – Broken Access Control** | SQLi can return an arbitrary row (e.g. admin); authentication and authorization are bypassed. | Referenced under Injection |

---

## 5. Insecure or Missing Field Attributes (from DOM/HTML)

### 5.1 Missing

- **maxlength:** Not set on username or password. Enables very long inputs and increases risk of DoS or unexpected server behavior.
- **autocomplete:** Not set. For sensitive login forms, `autocomplete="off"` on password (and optionally username) is often recommended for shared devices; alternatively use `autocomplete="current-password"` and `autocomplete="username"` for controlled behavior.
- **pattern / inputmode:** Not used. Could be used to suggest format (e.g. username format) but must not be relied upon for security.

### 5.2 Present

- **required:** Reduces accidental empty submission; does not protect against injection or brute force.
- **type="password":** Ensures the password field is masked in the UI.
- **id / name / labels:** Support accessibility and form submission; no security impact.

### 5.3 Security headers

- Security headers (e.g. CSP, X-Frame-Options, HSTS) are not inferable from the DOM. They should be assessed at the HTTP response level separately from this form-focused analysis.

---

## Summary

The login form and its backend have critical gaps: **SQL injection via the username field**, **weak password hashing (MD5)**, **no rate limiting or MFA**, and **minimal input validation** (no server-side length/format checks and no parameterized queries). The form’s HTML attributes do not mitigate these issues; remediation must be implemented server-side (parameterized queries, validation, strong hashing, rate limiting) and optionally strengthened with client-side and attribute-level improvements (e.g. `maxlength`, `autocomplete`).
