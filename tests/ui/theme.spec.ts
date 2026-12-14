import { expect, test } from "@playwright/test";
import { openEditor } from "./helpers";

test("Systemdesign folgt dem Betriebssystem und manuelle Auswahl bleibt gespeichert", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");

  const theme = page.getByRole("combobox", { name: "Design", exact: true });
  const topbar = page.locator(".topbar");
  await expect(theme).toHaveValue("system");
  await expect(topbar).toHaveCSS("background-color", "rgb(19, 29, 43)");

  await page.emulateMedia({ colorScheme: "light" });
  await expect(topbar).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await theme.selectOption("dark");
  await page.reload();
  await expect(theme).toHaveValue("dark");
  await expect(topbar).toHaveCSS("background-color", "rgb(19, 29, 43)");

  await page.emulateMedia({ colorScheme: "dark" });
  await theme.selectOption("light");
  await page.reload();
  await expect(theme).toHaveValue("light");
  await expect(topbar).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await theme.selectOption("system");
  await page.reload();
  await expect(theme).toHaveValue("system");
  await expect(topbar).toHaveCSS("background-color", "rgb(19, 29, 43)");
});

test("Design gilt im Editor, in der Simulation und in Dialogen", async ({
  page,
}) => {
  await openEditor(page);
  const theme = page.getByRole("combobox", { name: "Design", exact: true });
  await theme.selectOption("dark");

  const canvas = page.locator(".workspace .canvas-viewport").first();
  const artboardBackground = canvas.locator(".artboard > rect").first();
  const fill = await artboardBackground.getAttribute("fill");
  expect(fill).toBeTruthy();
  await expect(canvas).toHaveCSS("background-color", "rgb(11, 17, 26)");

  await theme.selectOption("light");
  await expect(canvas).toHaveCSS("background-color", "rgb(231, 238, 245)");
  await expect(artboardBackground).toHaveAttribute("fill", fill!);

  await page.locator(".sim-toggle").click();
  await expect(page.locator(".simulator-panel")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );

  await page.getByTitle("Neuer Rennbildschirm", { exact: true }).click();
  await expect(page.getByRole("dialog")).toHaveCSS(
    "background-color",
    "rgb(255, 255, 255)",
  );
});

test("Windows-Systemdesign hat Vorrang vor der anfänglichen WebView-Einstellung", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    type Scheme = "light" | "dark";
    let system: Scheme = "dark";
    let override: Scheme | null = null;
    let themeHandler: number | undefined;
    const callbacks: Array<(event: { payload: Scheme }) => void> = [];
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: { currentWindow: { label: "main" } },
        transformCallback: (callback: (event: { payload: Scheme }) => void) =>
          callbacks.push(callback) - 1,
        invoke: async (
          command: string,
          args?: { event?: string; handler?: number; value?: Scheme | null },
        ) => {
          if (command === "plugin:window|theme") return override ?? system;
          if (command === "plugin:window|set_theme")
            override = args?.value ?? null;
          if (command === "plugin:event|listen") {
            if (args?.event === "tauri://theme-changed")
              themeHandler = args.handler;
            return args?.handler;
          }
        },
      },
    });
    window.addEventListener("test-system-theme", (event) => {
      system = (event as CustomEvent<Scheme>).detail;
      if (themeHandler !== undefined)
        callbacks[themeHandler]?.({ payload: override ?? system });
    });
  });
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Design", exact: true });
  const topbar = page.locator(".topbar");
  const changeSystemTheme = (scheme: "light" | "dark") =>
    page.evaluate((detail) => {
      window.dispatchEvent(new CustomEvent("test-system-theme", { detail }));
    }, scheme);

  await expect(theme).toHaveValue("system");
  await expect(topbar).toHaveCSS("background-color", "rgb(19, 29, 43)");
  await changeSystemTheme("light");
  await expect(topbar).toHaveCSS("background-color", "rgb(255, 255, 255)");

  await theme.selectOption("dark");
  await changeSystemTheme("light");
  await expect(topbar).toHaveCSS("background-color", "rgb(19, 29, 43)");
  await theme.selectOption("system");
  await expect(topbar).toHaveCSS("background-color", "rgb(255, 255, 255)");
});
