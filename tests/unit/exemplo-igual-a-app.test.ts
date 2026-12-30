import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * A oficina de exemplo (/exemplo) é onde quem visita o site conhece a app. Tem de ter os mesmos ecrãs de /app,
 * e não cópias: assim, cada correção na app chega também ao exemplo.
 */
const APP = join(process.cwd(), "src/app/app");
const EXAMPLE = join(process.cwd(), "src/app/exemplo");

function pages(dir: string, base = ""): string[] {
  return readdirSync(join(dir, base), { withFileTypes: true }).flatMap((entry) => {
    const path = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) return pages(dir, path);
    return entry.name === "page.tsx" ? [path] : [];
  });
}

describe("a oficina de exemplo mostra os ecrãs da app", () => {
  it.each(pages(APP))("%s é o mesmo ecrã nos dois sítios", (page) => {
    const file = join(EXAMPLE, page);
    expect(existsSync(file), `falta src/app/exemplo/${page}`).toBe(true);
    expect(readFileSync(file, "utf8")).toContain(`export { default } from "@/app/app/${page.replace(/\.tsx$/, "")}"`);
  });
});
