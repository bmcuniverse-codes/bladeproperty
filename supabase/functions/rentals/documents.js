// The Vercel build includes these same checks in the application bundle.
export const maxDocumentSize = 20 * 1024 * 1024;
export function documentType(bytes) {
  const matches = (...sig) => sig.every((v, i) => bytes[i] === v);
  const ascii = (i, n) => String.fromCharCode(...bytes.subarray(i, i + n));
  if (
    /^[\t\r\n ]*%PDF-\d\.\d/.test(ascii(matches(239, 187, 191) ? 3 : 0, 1024))
  )
    return "application/pdf";
  if (matches(255, 216, 255)) return "image/jpeg";
  if (matches(137, 80, 78, 71, 13, 10, 26, 10)) return "image/png";
  if (["GIF87a", "GIF89a"].includes(ascii(0, 6))) return "image/gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP") return "image/webp";
  if (
    matches(73, 73, 42, 0) ||
    matches(77, 77, 0, 42) ||
    matches(73, 73, 43, 0) ||
    matches(77, 77, 0, 43)
  )
    return "image/tiff";
  if (
    ascii(0, 2) === "BM" &&
    bytes.length >= 26 &&
    bytes[6] === 0 &&
    bytes[7] === 0
  )
    return "image/bmp";
  if (matches(255, 10) || matches(0, 0, 0, 12, 74, 88, 76, 32, 13, 10, 135, 10))
    return "image/jxl";
  if (matches(0, 0, 0, 12, 106, 80, 32, 32, 13, 10, 135, 10))
    return "image/jp2";
  if (ascii(4, 4) === "ftyp" && bytes.length >= 16) {
    const brand = ascii(8, 4);
    if (["avif", "avis"].includes(brand)) return "image/avif";
    if (
      ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs"].includes(
        brand,
      )
    )
      return "image/heic";
    if (["mif1", "msf1", "heif"].includes(brand)) return "image/heif";
  }
  return null;
}
