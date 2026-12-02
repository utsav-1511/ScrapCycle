export function readPhoto(value) {
  if (typeof value !== 'string') return null;
  const match = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(value);
  if (!match) return null;
  const bytes = Buffer.from(match[3], 'base64');
  if (!bytes.length || bytes.length > 1_000_000 || bytes.toString('base64') !== match[3]) return null;
  const isJpeg = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const isPng = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const isWebp = bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
  if (!{ jpeg: isJpeg, png: isPng, webp: isWebp }[match[2]]) return null;
  return { image: bytes, imageType: match[1] };
}
