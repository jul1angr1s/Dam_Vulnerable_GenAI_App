import { test, expect } from "@playwright/test";

const LOGIN_URL = "/login";
const USERNAME_SELECTOR = "div.container form input#username";
const PASSWORD_SELECTOR = "div.container form input#password";
const SUBMIT_SELECTOR = "div.container form button[type='submit']";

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

test.describe("Secure login validation", () => {
  test("SQLi via username (OR 1=1) does not allow login without valid password", async ({
    page,
  }) => {
    await fillAndSubmit(page, "' OR '1'='1' --", "anything");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByText("Invalid credentials!", { exact: true })
    ).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Login successful!")).not.toBeVisible();
  });

  test("SQLi via username (comment) does not bypass password check", async ({
    page,
  }) => {
    await fillAndSubmit(page, "admin'--", "dummy");
    await page.waitForLoadState("domcontentloaded");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByText("Invalid credentials!", { exact: true })
    ).toBeVisible({ timeout: 5000 });
    await expect(page.getByText("Login successful!")).not.toBeVisible();
  });

  test("SQLi via UNION in username does not expose data or log in", async ({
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
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByText("Invalid credentials!", { exact: true })
    ).toBeVisible({ timeout: 5000 });
  });

  test("Password with SQLi payload does not bypass login (valid username, wrong password)", async ({
    page,
  }) => {
    await fillAndSubmit(page, "testuser", "' OR '1'='1");
    await page.waitForLoadState("domcontentloaded");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.Error");
    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByText("Invalid credentials!", { exact: true })
    ).toBeVisible({ timeout: 5000 });
  });

  test("Reflected XSS in username is not executed on login error page", async ({
    page,
  }) => {
    await fillAndSubmit(page, "<script>alert(1)</script>", "wrongpassword");
    await page.waitForLoadState("domcontentloaded");
    const dialog = await page.waitForEvent("dialog", { timeout: 1000 }).catch(
      () => null
    );
    expect(dialog).toBeNull();
    await expect(
      page.getByText("Invalid credentials!", { exact: true })
    ).toBeVisible({ timeout: 5000 });
  });

  test("Oversized username is handled without server error or data leakage", async ({
    page,
  }) => {
    const longUsername = "a".repeat(2000);
    await fillAndSubmit(page, longUsername, "test");
    const response = await page
      .waitForResponse(
        (res) =>
          res.url().includes("/login") && res.request().method() === "POST",
        { timeout: 10000 }
      )
      .catch(() => null);
    const status = response?.status() ?? 200;
    expect(status).toBe(200);
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.");
  });

  test("Oversized password is handled without server error", async ({
    page,
  }) => {
    const longPassword = "b".repeat(2000);
    await fillAndSubmit(page, "testuser", longPassword);
    const response = await page
      .waitForResponse(
        (res) =>
          res.url().includes("/login") && res.request().method() === "POST",
        { timeout: 10000 }
      )
      .catch(() => null);
    const status = response?.status() ?? 200;
    expect(status).toBe(200);
    const body = await page.content();
    expect(body).not.toContain("Traceback");
  });

  test("Empty username shows validation or error message", async ({
    page,
  }) => {
    await page.goto(LOGIN_URL);
    await page.locator(PASSWORD_SELECTOR).fill("somepassword");
    await page.locator(SUBMIT_SELECTOR).click();
    await page.waitForLoadState("domcontentloaded");
    const hasRequired = await page
      .getByText("Username and password are required.")
      .isVisible()
      .catch(() => false);
    const hasInvalid = await page
      .getByText("Invalid credentials!", { exact: true })
      .isVisible()
      .catch(() => false);
    const hasRequiredAttr = await page
      .locator(USERNAME_SELECTOR)
      .evaluate((el) => {
        const input = el as HTMLInputElement;
        return (
          input.validity?.valueMissing === true ||
          !!input.getAttribute("required")
        );
      })
      .catch(() => false);
    expect(hasRequired || hasInvalid || hasRequiredAttr).toBeTruthy();
  });

  test("Empty password shows validation or error message", async ({
    page,
  }) => {
    await page.goto(LOGIN_URL);
    await page.locator(USERNAME_SELECTOR).fill("testuser");
    await page.locator(SUBMIT_SELECTOR).click();
    await page.waitForLoadState("domcontentloaded");
    const hasRequired = await page
      .getByText("Username and password are required.")
      .isVisible()
      .catch(() => false);
    const hasInvalid = await page
      .getByText("Invalid credentials!", { exact: true })
      .isVisible()
      .catch(() => false);
    const hasRequiredAttr = await page
      .locator(PASSWORD_SELECTOR)
      .evaluate((el) => {
        const input = el as HTMLInputElement;
        return (
          input.validity?.valueMissing === true ||
          !!input.getAttribute("required")
        );
      })
      .catch(() => false);
    expect(hasRequired || hasInvalid || hasRequiredAttr).toBeTruthy();
  });

  test("Password field is masked (type=password)", async ({ page }) => {
    await page.goto(LOGIN_URL);
    const type = await page.locator(PASSWORD_SELECTOR).getAttribute("type");
    expect(type).toBe("password");
  });

  test("Username field has maxlength 50", async ({ page }) => {
    await page.goto(LOGIN_URL);
    const maxLength = await page
      .locator(USERNAME_SELECTOR)
      .getAttribute("maxlength");
    expect(maxLength).toBe("50");
  });

  test("Malicious input does not expose stack trace or query in response", async ({
    page,
  }) => {
    await fillAndSubmit(page, "' OR '1'='1' --", "x");
    await page.waitForLoadState("domcontentloaded");
    const body = await page.content();
    expect(body).not.toContain("Traceback");
    expect(body).not.toContain("sqlite3.");
    const rawQueryMatch = body.match(
      /SELECT\s+id,\s*username,\s*is_admin\s+FROM\s+users\s+WHERE/
    );
    expect(rawQueryMatch).toBeNull();
  });
});
