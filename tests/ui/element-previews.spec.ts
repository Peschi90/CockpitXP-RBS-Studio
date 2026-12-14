import { expect, test } from "@playwright/test";
import { createTemplate } from "../../src/core/templates";
import { openEditor } from "./helpers";

test("Elementkarten zeigen Beispiele und neue Ebenen zeigen passende Piktogramme", async ({
  page,
}) => {
  await openEditor(page);
  await page.getByRole("button", { name: "Elemente", exact: true }).click();
  const catalog = page.locator(".catalog-grid");
  await expect(
    catalog.getByRole("button", { name: "Rundenzeit", exact: true }),
  ).toContainText("12,684");
  const tank = catalog.getByRole("button", { name: "Tankbalken", exact: true });
  await expect(tank.locator(".element-bar > span")).toHaveAttribute(
    "style",
    "width: 68%;",
  );
  await tank.click();

  await page.getByRole("button", { name: "Ebenen", exact: true }).click();
  const tankLayer = page.locator(".layer-row.selected");
  await expect(tankLayer).toContainText("Tankbalken");
  await expect(tankLayer.locator(".layer-type .element-bar")).toBeVisible();
});

test("RBS-Bibliothek zeigt Dateien bei Maus- und Tastaturauswahl im Vorschaufeld", async ({
  page,
}) => {
  const template = createTemplate("race");
  await page.addInitScript(
    ({ template }) => {
      const entries = [
        { name: "Abendrennen", path: "C:/Abend.xml", category: "Club" },
        { name: "Training", path: "C:/Training.xml", category: "Club" },
      ];
      Object.assign(window, {
        isTauri: true,
        __TAURI_INTERNALS__: {
          metadata: { currentWindow: { label: "main" } },
          transformCallback: () => 1,
          invoke: async (command: string, args: { path?: string }) => {
            if (command === "list_library") return entries;
            if (command === "preview_document" || command === "open_document") {
              const entry = entries.find(({ path }) => path === args.path);
              const source = template.replace(
                "CLUB RACE",
                entry?.name.toUpperCase() ?? "UNBEKANNT",
              );
              if (command === "preview_document") return [source, {}];
              return {
                source,
                path: entry?.path,
                assets: {},
                warnings: [],
                encoding: "latin1",
                hash: "saved",
              };
            }
            if (command === "load_assets") return [{}, []];
            if (command === "system_palette") return [];
            if (command === "plugin:event|listen") return 1;
          },
        },
      });
    },
    { template },
  );

  await openEditor(page);
  const editor = page.locator(".center-workspace .artboard").first();
  await expect(editor).toContainText("CLUB RACE");

  await page
    .getByRole("button", { name: "Rennbildschirme", exact: true })
    .click();
  const preview = page.locator(".library-preview .artboard");
  await expect(preview).toContainText("ABENDRENNEN");

  const training = page.getByRole("button", { name: /Training/ });
  await training.hover();
  await expect(preview).toContainText("TRAINING");
  await expect(editor).toContainText("CLUB RACE");

  await page.getByRole("button", { name: /Abendrennen/ }).focus();
  await expect(preview).toContainText("ABENDRENNEN");
  await training.click();
  await expect(editor).toContainText("TRAINING");
});
