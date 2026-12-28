import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

/** Finds public/images/<name>.webp|png|jpg. Until a photo is added, pages use illustrations. */
export function findImage(name: string): string | undefined {
  for (const ext of ["webp", "png", "jpg"])
    if (existsSync(path.join(process.cwd(), "public", "images", `${name}.${ext}`))) return `/images/${name}.${ext}`;
}
