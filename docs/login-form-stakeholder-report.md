# Login Form Security Status Report (Stakeholder Summary)

**Application:** CyberSec Bank (vulnerable training version)  
**Scope:** Login page where users enter username and password  
**Assessment type:** Security evaluation aligned with OWASP Top 10

---

## Overall Security Risk Rating

**Rating: Critical**

**Justification:** The login form is vulnerable to **SQL injection** in the username field. An attacker can log in without knowing a valid password by entering specially crafted text in the username box. This can also be used to gain administrative access. In addition, passwords are stored using an outdated, weak method (MD5), and there is no limit on failed login attempts. Together, these issues severely compromise the security of user authentication and fall under OWASP Top 10 categories for Injection (A03:2021), Identification and Authentication Failures (A07:2021), and Cryptographic Failures (A02:2021).

---

## Plain-Language Summary

### What was assessed

The login page where users enter their username and password to access the application.

### Findings

1. **SQL injection (Critical)**  
   Attackers can log in without a valid password by entering specially crafted text in the username field. In some cases, this can be used to log in as an administrator.

2. **Weak password storage (High)**  
   Passwords are stored using an outdated, weak method (MD5). If the database is exposed, passwords can be cracked much more easily than with modern standards.

3. **No protection against guessing (High)**  
   There is no limit on how many times someone can try different passwords. This allows brute-force and credential-stuffing attacks.

4. **No multi-factor authentication (Medium)**  
   Only a username and password are required. There is no second factor (e.g. code on a phone) to reduce the impact of stolen or guessed credentials.

5. **Lack of input checks (Medium)**  
   Username and password are not checked for length or allowed characters. This increases the risk of abuse and can lead to errors or unstable behavior.

---

## Prioritized Remediation Recommendations

1. **Critical – Fix SQL injection**  
   Use parameterized database queries (never build SQL by pasting user input into the query string) and enforce server-side validation and length limits on username and password.

2. **High – Strengthen password storage and login protection**  
   Replace MD5 with a strong, modern hashing algorithm (e.g. bcrypt or Argon2) and implement login rate limiting and account lockout after repeated failures.

3. **Medium – Harden configuration and inputs**  
   Add reasonable maximum lengths on the login fields (e.g. `maxlength` and server-side checks), turn off autocomplete on the password field where appropriate, ensure error messages do not expose technical details (e.g. stack traces or SQL), and use a strong, non-hardcoded secret for session management.

4. **Lower – Broader hardening**  
   Consider multi-factor authentication and security headers (e.g. Content-Security-Policy) as part of a wider security improvement plan.

---

## Compliance Notes (OWASP Top 10)

This assessment references the following OWASP Top 10 (2021) categories:

- **A03:2021 – Injection:** Addressed by fixing SQL injection via parameterized queries and input validation.
- **A07:2021 – Identification and Authentication Failures:** Addressed by strong password hashing, rate limiting, lockout, and optional MFA.
- **A02:2021 – Cryptographic Failures:** Addressed by replacing MD5 with a suitable password hashing algorithm.

Implementing the prioritized remediation above will directly improve alignment with these categories for the login form and authentication flow.
