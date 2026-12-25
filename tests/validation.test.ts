import assert from "node:assert/strict";
import test from "node:test";
import {
  buildSocialEmbedUrl,
  buildWhatsappUrl,
  detectImageMime,
  detectVideoMime,
  formatRupiah,
  formatIndonesianNumber,
  formatRupiahWithWords,
  formatIndonesianPriceInput,
  getPromotionStatus,
  getStartingOtrPrice,
  getVehicleImages,
  isBlobStorageUrl,
  isLocalUploadPath,
  isSafeMediaUrl,
  isValidAdminUsername,
  isValidDateRange,
  optionalHttpsUrl,
  optionalMediaUrl,
  parseMonthKey,
  parseOptionalPriceIdr,
  parseOptionalProductionYear,
  parseVehicleGalleryUrls,
  parseVehicleVariants,
  parseVehicleVideos,
  splitMultilineList,
  validateAdminPassword,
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

test("Video magic-byte detection", () => {
  const mp4 = new Uint8Array([0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
  const mov = new Uint8Array([0, 0, 0, 0x14, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20]);
  const webm = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81, 0, 0, 0, 0]);
  const fake = new TextEncoder().encode("not-a-video-file");
  assert.equal(detectVideoMime(mp4), "video/mp4");
  assert.equal(detectVideoMime(mov), "video/quicktime");
  assert.equal(detectVideoMime(webm), "video/webm");
  assert.equal(detectVideoMime(fake), null);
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

test("Local upload path and media URL validation", () => {
  assert.equal(isLocalUploadPath("/uploads/gallery/abc-123.webp"), true);
  assert.equal(isLocalUploadPath("/uploads/vehicles/vid-1.mp4"), true);
  assert.equal(isLocalUploadPath("/uploads/gallery/../secret.webp"), false);
  assert.equal(isLocalUploadPath("/uploads/unknown/a.webp"), false);
  assert.equal(optionalMediaUrl("/uploads/vehicles/car-1.jpg").error, null);
  assert.equal(optionalMediaUrl("https://example.com/car.jpg").error, null);
  assert.ok(optionalMediaUrl("javascript:alert(1)").error);
  assert.equal(isSafeMediaUrl("/uploads/gallery/photo.png"), true);
  assert.equal(isSafeMediaUrl("http://example.com/photo.png"), false);
});

test("Rupiah formatting and starting OTR calculation", () => {
  assert.equal(formatRupiah(164400000), "Rp164.400.000");
  assert.equal(formatRupiah(0), "");
  assert.equal(formatRupiah(null), "");
  assert.equal(formatIndonesianNumber(5000000), "lima juta");
  assert.equal(formatRupiahWithWords(5000000), "Rp5.000.000 (lima juta)");
  assert.equal(formatIndonesianPriceInput("5000000"), "5.000.000");
  assert.equal(formatIndonesianPriceInput("5.000.000"), "5.000.000");
  assert.equal(parseOptionalPriceIdr("Rp164.400.000").value, 164400000);
  assert.equal(parseOptionalPriceIdr("164400000").value, 164400000);
  assert.ok(parseOptionalPriceIdr("abc").error);

  const fromDirect = getStartingOtrPrice({ priceFromIdr: 164400000, priceLabel: "OTR" });
  assert.equal(
    fromDirect.formatted,
    "Rp164.400.000 (seratus enam puluh empat juta empat ratus ribu)",
  );
  assert.equal(fromDirect.isStartingFrom, true);

  const fromVariants = getStartingOtrPrice({
    variants: [{ priceIdr: 185000000 }, { priceIdr: 164400000 }],
  });
  assert.equal(
    fromVariants.formatted,
    "Rp164.400.000 (seratus enam puluh empat juta empat ratus ribu)",
  );
  assert.equal(fromVariants.isStartingFrom, true);

  const fromLabel = getStartingOtrPrice({ priceLabel: "Hubungi Sales" });
  assert.equal(fromLabel.formatted, "Hubungi Sales");
  assert.equal(fromLabel.isStartingFrom, false);
});

test("Production year, gallery, videos, variants, and multiline splitting", () => {
  assert.equal(parseOptionalProductionYear("2026").value, 2026);
  assert.ok(parseOptionalProductionYear("26").error);
  assert.equal(parseOptionalProductionYear("").value, null);

  assert.deepEqual(
    getVehicleImages({
      imageUrl: "https://abc.public.blob.vercel-storage.com/1.webp",
      galleryImages: [
        "https://abc.public.blob.vercel-storage.com/1.webp",
        "https://abc.public.blob.vercel-storage.com/2.webp",
      ],
    }),
    [
      "https://abc.public.blob.vercel-storage.com/1.webp",
      "https://abc.public.blob.vercel-storage.com/2.webp",
    ]
  );

  const gallery = parseVehicleGalleryUrls([
    "/uploads/vehicles/a.jpg",
    "/uploads/vehicles/a.jpg",
    "https://abc.public.blob.vercel-storage.com/b.webp",
  ]);
  assert.equal(gallery.error, null);
  assert.equal(gallery.value.length, 2);

  const videos = parseVehicleVideos([
    { url: "https://abc.public.blob.vercel-storage.com/demo.mp4", title: "Review", mimeType: "video/mp4" },
    { url: "javascript:alert(1)", title: "Bad" },
  ]);
  assert.ok(videos.error);

  const variants = parseVehicleVariants([
    { name: "1.0 M MT", priceIdr: "164400000", priceLabel: "" },
    { name: "", priceIdr: "", priceLabel: "" },
  ]);
  assert.equal(variants.error, null);
  assert.equal(variants.value.length, 1);
  assert.equal(variants.value[0].priceIdr, 164400000);

  assert.deepEqual(splitMultilineList("- Dual Airbag\n• ABS + EBD; Rear Camera"), [
    "Dual Airbag",
    "ABS + EBD",
    "Rear Camera",
  ]);
});

test("Admin username and password validation", () => {
  assert.equal(isValidAdminUsername("admin.daihatsu_1"), true);
  assert.equal(isValidAdminUsername("a"), false);
  assert.equal(isValidAdminUsername("bad user!"), false);
  assert.ok(validateAdminPassword("", true));
  assert.equal(validateAdminPassword("", false), null);
  assert.ok(validateAdminPassword("1234567", true));
  assert.equal(validateAdminPassword("aman12345", true), null);
});
