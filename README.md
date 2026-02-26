# CyberSec Webapp Demo

Security tests and documentation for the vulnerable and secure training applications.

## Running the login form security tests

1. **Install Node dependencies and Playwright browsers**

   ```bash
   cd cybersec-webapp-demo
   npm install
   npx playwright install chromium
   ```

2. **Start the vulnerable application** (in a separate terminal)

   From the repo root:

   ```bash
   cd cybersec-webapp-demo/vulnerable-app
   pip install flask   # if not already installed
   python app.py
   ```

   The app will listen on `http://127.0.0.1:5000`.

3. **Run the security test suite**

   ```bash
   cd cybersec-webapp-demo
   npm run test
   # or only the login security tests:
   npm run test:security
   ```

   To use a different base URL (e.g. if the app runs on another port):

   ```bash
   BASE_URL=http://localhost:5001 npm run test
   ```

## Secure login validation

After the client has applied fixes, validate that the login at **http://127.0.0.1:5001/login** (secure app) is safe:

1. **Start the secure application** (in a separate terminal)

   ```bash
   cd cybersec-webapp-demo/secure-app
   pip install flask bcrypt   # if not already installed
   python app.py
   ```

   The app will listen on `http://127.0.0.1:5001`.

2. **Run the secure login validation suite**

   ```bash
   cd cybersec-webapp-demo
   npm run test:secure
   ```

   Or with an explicit base URL:

   ```bash
   BASE_URL=http://127.0.0.1:5001 npx playwright test tests/login-form-security-secure.spec.ts
   ```

3. **Interpret results**

   - **All tests pass:** The login at http://127.0.0.1:5001/login is validated as safe for the issues covered (SQLi, XSS, error leakage, input validation, and controls such as `maxlength` and `type="password"`).
   - **Any test fails:** The login still needs adjustments; the failing test name and assertion indicate what to fix.

   The secure spec uses the client-provided DOM (`div.container > form > input#username`, `input#password`, submit "Login") and expects the fixed behavior: SQLi does not log in, no Traceback/sqlite in responses, and `maxlength="50"` / `type="password"` on the fields.

## Documentation

- [Login form security gap analysis](docs/login-form-security-gap-analysis.md) — OWASP-aligned assessment of the vulnerable login form.
- [Stakeholder security report](docs/login-form-stakeholder-report.md) — Non-technical summary, risk rating, and remediation.
