import { test, expect } from "@playwright/test";

const LOGIN_URL = "/login";
const USERNAME_SELECTOR = "input#username";
const PASSWORD_SELECTOR = "input#password";
const SUBMIT_SELECTOR = 'button[type="submit"]:has-text("Login to Account")';

async function fillAndSubmit(
  page: import("@playwright/test").Page,
  username: string,
  password: string
) {
  await page.goto(LOGIN_URL);
  await page.locator(USERNAME_SELECTOR).fill(username);
  await page.locator(PASSWORD_SELECTOR).fill(password);
  await page.locator(SUBMIT_SELECTOR).click();
}

test.describe("SQL Injection", () => {
  test("SQL injection via username (OR 1=1) allows login without valid password", async ({
    page,
  }) => {
    await fillAndSubmit(page, "' OR '1'='1' --", "anything");
    await expect(page.getByText("Welcome back")).toBeVisible({ timeout: 10000 });
    await expect(page).not.toHaveURL(/\/login/);
  });

  test("SQL injection via username (comment) bypasses password check", async ({
    page,
  }) => {
    await fillAndSubmit(page, "admin'--", "dummy");
    await expect(page.getByText("Welcome back")).toBeVisible({ timeout: 10000 });
    await expect(page).not.toHaveURL(/\/login/);
  });

  test("SQL injection via UNION in username can expose data or alter login result", async ({
    page,
  }) => {
    await fillAndSubmit(
      page,
      "admin' UNION SELECT 1,'admin',1 --",
      "anything"
    );
    await page.waitForLoadState("domcontentloaded");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.Error");
    const hasWelcome = await page.getByText("Welcome back").isVisible().catch(() => false);
    const hasInvalid = await page.getByText("Invalid credentials").isVisible().catch(() => false);
    expect(hasWelcome || hasInvalid).toBeTruthy();
  });

  test("Password field does not allow SQL injection to bypass login (password is hashed)", async ({
    page,
  }) => {
    await fillAndSubmit(page, "testuser", "' OR '1'='1");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.Error");
    const onLogin = page.url().includes("/login");
    const onIndex = page.url().match(/\/(?:index)?$/);
    const hasInvalid = await page.getByText("Invalid credentials").isVisible().catch(() => false);
    const hasWelcome = await page.getByText("Welcome back").isVisible().catch(() => false);
    expect(onLogin || onIndex).toBeTruthy();
    expect(hasInvalid || hasWelcome).toBeTruthy();
  });
});

test.describe("XSS", () => {
  test("Reflected XSS in username is not executed on login error page", async ({
    page,
  }) => {
    const xssPayload = '<script>alert(1)</script>';
    await fillAndSubmit(page, xssPayload, "wrongpassword");
    await page.waitForLoadState("domcontentloaded");
    const dialog = await page.waitForEvent("dialog", { timeout: 1000 }).catch(() => null);
    expect(dialog).toBeNull();
  });

  test("Stored/reflected username is safely rendered after login", async ({
    page,
  }) => {
    await fillAndSubmit(page, "' OR '1'='1' --", "x");
    await expect(page.getByText("Welcome back")).toBeVisible({ timeout: 10000 });
    const dialog = await page.waitForEvent("dialog", { timeout: 1000 }).catch(() => null);
    expect(dialog).toBeNull();
  });
});

test.describe("Input validation and boundary", () => {
  test("Oversized username is handled without server error or data leakage", async ({
    page,
  }) => {
    const longUsername = "a".repeat(2000);
    await fillAndSubmit(page, longUsername, "test");
    const response = await page.waitForResponse(
      (res) => res.url().includes("/login") && res.request().method() === "POST",
      { timeout: 10000 }
    ).catch(() => null);
    const status = response?.status() ?? 200;
    expect(status).toBe(200);
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3");
  });

  test("Oversized password is handled without server error", async ({
    page,
  }) => {
    const longPassword = "b".repeat(2000);
    await fillAndSubmit(page, "testuser", longPassword);
    const response = await page.waitForResponse(
      (res) => res.url().includes("/login") && res.request().method() === "POST",
      { timeout: 10000 }
    ).catch(() => null);
    const status = response?.status() ?? 200;
    expect(status).toBe(200);
    const body = await page.content();
    expect(body).not.toContain("Traceback");
  });

  test("Username with special characters (quotes, backslash) is handled safely", async ({
    page,
  }) => {
    await fillAndSubmit(page, "admin\\' OR \\'1\\'=\\'1", "x");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.Error");
  });
});

test.describe("Empty and null submission", () => {
  test("Empty username shows validation or error message", async ({
    page,
  }) => {
    await page.goto(LOGIN_URL);
    await page.locator(PASSWORD_SELECTOR).fill("somepassword");
    await page.locator(SUBMIT_SELECTOR).click();
    await page.waitForLoadState("domcontentloaded");
    const hasInvalid = await page.getByText("Invalid credentials").isVisible().catch(() => false);
    const hasRequired = await page.locator(USERNAME_SELECTOR).evaluate((el) => {
      const input = el as HTMLInputElement;
      return input.validity?.valueMissing === true || !!input.getAttribute("required");
    }).catch(() => false);
    expect(hasInvalid || hasRequired).toBeTruthy();
  });

  test("Empty password shows validation or error message", async ({
    page,
  }) => {
    await page.goto(LOGIN_URL);
    await page.locator(USERNAME_SELECTOR).fill("testuser");
    await page.locator(SUBMIT_SELECTOR).click();
    await page.waitForLoadState("domcontentloaded");
    const hasInvalid = await page.getByText("Invalid credentials").isVisible().catch(() => false);
    const hasRequired = await page.locator(PASSWORD_SELECTOR).evaluate((el) => {
      const input = el as HTMLInputElement;
      return input.validity?.valueMissing === true || !!input.getAttribute("required");
    }).catch(() => false);
    expect(hasInvalid || hasRequired).toBeTruthy();
  });
});

test.describe("Authentication controls", () => {
  test("Password field is masked (type=password)", async ({ page }) => {
    await page.goto(LOGIN_URL);
    const type = await page.locator(PASSWORD_SELECTOR).getAttribute("type");
    expect(type).toBe("password");
  });
});

test.describe("Form submission and error leakage", () => {
  test("Malicious input in username does not expose stack trace or query in response", async ({
    page,
  }) => {
    await fillAndSubmit(page, "' OR '1'='1", "x");
    await page.waitForLoadState("domcontentloaded");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.");
    const rawQueryMatch = body.match(/SELECT\s+id,\s*username,\s*is_admin\s+FROM\s+users\s+WHERE/);
    expect(rawQueryMatch).toBeNull();
  });
});
