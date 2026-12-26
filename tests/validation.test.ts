import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSocialEmbedUrl,
  buildWhatsappUrl,
  detectImageMime,
  getPromotionStatus,
  isBlobStorageUrl,
  isDirectMediaUrl,
  isLocalUploadPath,
  isSafeMediaUrl,
  isValidDateRange,
  formatRupiahWithWords,
  getStartingOtrPrice,
  optionalHttpsUrl,
  optionalMediaUrl,
  parseMonthKey,
  parseOptionalPriceIdr,
  parseRating,
  parseVehicleGalleryUrls,
  parseVehicleVideos,
} from "../lib/validation.ts";

test("WhatsApp URL normalization and encoding", () => {
  assert.equal(
    buildWhatsappUrl("0877-3876-6236", "Halo Mas, tanya Rocky!"),
    "https://wa.me/6287738766236?text=Halo%20Mas%2C%20tanya%20Rocky!"
  );
  assert.equal(buildWhatsappUrl("1234", "Halo"), null);
  assert.equal(buildWhatsappUrl("", "Halo"), null);
});

test("HTTPS URL validation blocks non-HTTPS schemes", () => {
  assert.equal(optionalHttpsUrl("https://example.com/a.jpg").error, null);
  assert.ok(optionalHttpsUrl("javascript:alert(1)").error);
  assert.ok(optionalHttpsUrl("http://example.com/a.jpg").error);
  assert.ok(optionalHttpsUrl("https://user:pass@example.com/a.jpg").error);
  assert.ok(optionalHttpsUrl("https://127.0.0.1/a.jpg").error);
  assert.ok(optionalHttpsUrl("https://localhost./a.jpg").error);
  assert.equal(optionalHttpsUrl("").value, null);
});

test("Promotion date range and status calculation", () => {
  assert.equal(isValidDateRange("2026-12-01", "2026-12-31"), true);
  assert.equal(isValidDateRange("2026-12-31", "2026-12-01"), false);
  assert.equal(
    getPromotionStatus({ isPublished: false, startsAt: "2026-12-01", endsAt: "2026-12-31" }, "2026-12-24"),
    "draft"
  );
  assert.equal(
    getPromotionStatus({ isPublished: true, startsAt: "2026-12-25", endsAt: "2026-12-31" }, "2026-12-24"),
    "upcoming"
  );
  assert.equal(
    getPromotionStatus({ isPublished: true, startsAt: "2026-12-01", endsAt: "2026-12-31" }, "2026-12-24"),
    "active"
  );
  assert.equal(
    getPromotionStatus({ isPublished: true, startsAt: "2026-11-01", endsAt: "2026-11-30" }, "2026-12-24"),
    "expired"
  );
});

test("Image magic-byte detection", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const webp = new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]);
  const svg = new TextEncoder().encode("<svg xmlns='x'></svg>");
  assert.equal(detectImageMime(jpeg), "image/jpeg");
  assert.equal(detectImageMime(png), "image/png");
  assert.equal(detectImageMime(webp), "image/webp");
  assert.equal(detectImageMime(svg), null);
});

test("Social embed URL builder only allows official IG/FB permalinks", () => {
  assert.equal(
    buildSocialEmbedUrl("instagram", "https://www.instagram.com/reel/AbC123_x/"),
    "https://www.instagram.com/reel/AbC123_x/embed/captioned/"
  );
  assert.equal(
    buildSocialEmbedUrl("instagram", "https://evil.example/reel/AbC123/"),
    null
  );
  assert.ok(
    buildSocialEmbedUrl("facebook", "https://www.facebook.com/watch/?v=12345")?.startsWith(
      "https://www.facebook.com/plugins/video.php?href="
    )
  );
});

test("Month key and Blob URL checks", () => {
  assert.equal(parseMonthKey("2026-12"), "2026-12-01");
  assert.equal(parseMonthKey("2026-13"), null);
  assert.equal(isBlobStorageUrl("https://abc.public.blob.vercel-storage.com/x.webp"), true);
  assert.equal(isBlobStorageUrl("https://evil.example/x.webp"), false);
});

test("Review ratings accept only integer values from one to five", () => {
  assert.equal(parseRating(1), 1);
  assert.equal(parseRating(5), 5);
  assert.equal(parseRating(0), null);
  assert.equal(parseRating(6), null);
  assert.equal(parseRating(3.5), null);
  assert.equal(parseRating("5"), null);
});

test("Local upload path and media URL validation", () => {
  assert.equal(isLocalUploadPath("/uploads/gallery/abc-123.webp"), true);
  assert.equal(isLocalUploadPath("/uploads/gallery/../secret.webp"), false);
  assert.equal(isLocalUploadPath("/uploads/unknown/a.webp"), false);
  assert.equal(optionalMediaUrl("/uploads/vehicles/car-1.jpg").error, null);
  assert.equal(optionalMediaUrl("https://example.com/car.jpg").error, null);
  assert.equal(isLocalUploadPath("/uploads/vehicles/clip-1.mp4"), true);
  assert.equal(isDirectMediaUrl("https://example.com/car.jpg?size=large", "image"), true);
  assert.equal(isDirectMediaUrl("https://example.com/share/car", "image"), false);
  assert.equal(isDirectMediaUrl("https://example.com/clip.mp4", "video"), true);
  assert.equal(isDirectMediaUrl("https://localhost./clip.mp4", "video"), false);
  assert.ok(parseVehicleGalleryUrls(["https://example.com/share"]).error);
  assert.ok(parseVehicleVideos([{ url: "https://example.com/post/123" }]).error);
  assert.ok(optionalMediaUrl("javascript:alert(1)").error);
  assert.equal(isSafeMediaUrl("/uploads/gallery/photo.png"), true);
  assert.equal(isSafeMediaUrl("http://example.com/photo.png"), false);
});

test("Rupiah prices are formatted with Indonesian words", () => {
  assert.deepEqual(parseOptionalPriceIdr("5.000.000"), { value: 5_000_000, error: null });
  assert.ok(parseOptionalPriceIdr(-5_000_000).error);
  assert.ok(parseOptionalPriceIdr("5.5").error);
  assert.equal(formatRupiahWithWords(5_000_000), "Rp5.000.000 (lima juta)");
  assert.equal(getStartingOtrPrice({ priceLabel: "5000000" }).formatted, "Rp5.000.000 (lima juta)");
});
