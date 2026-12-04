import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { downloadGalleryImages } from "../lib/gallery.js";

test("one dead image link fails the whole gallery without writing files", async (t) => {
  const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: "#000" } })
    .png()
    .toBuffer();
  t.mock.method(globalThis, "fetch", async (url: string) =>
    url.endsWith("dead")
      ? new Response(null, { status: 404 })
      : new Response(new Uint8Array(png), { headers: { "content-type": "image/png" } }));
  const root = mkdtempSync(join(os.tmpdir(), "gallery-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const dir = join(root, "gallery");

  await assert.rejects(downloadGalleryImages(["https://x/ok", "https://x/dead"], dir), /image 2: HTTP 404/);
  assert.equal(existsSync(dir), false);
  assert.deepEqual(await downloadGalleryImages(["https://x/ok"], dir), ["gallery/screenshot1.webp"]);
});
