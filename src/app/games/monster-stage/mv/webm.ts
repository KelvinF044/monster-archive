/**
 * Browsers record webm as a live broadcast: the file says nothing about its own length, and many players then show no
 * time and no bar. This writes the length where the format wants it (EBML: Segment > Info > Duration). Pure.
 */

const INFO = [0x15, 0x49, 0xa9, 0x66], DURATION = [0x44, 0x89], SEGMENT = [0x18, 0x53, 0x80, 0x67];

/** An EBML number with its length mark: value, bytes used, and whether it is the "unknown" of a live file. */
function readSize(b: Uint8Array, at: number) {
  let length = 1;
  while (length <= 8 && !(b[at] & (0x80 >> (length - 1)))) length += 1;
  if (length > 8) return null;
  let value = b[at] & (0xff >> length), ones = value === 0xff >> length;
  for (let i = 1; i < length; i += 1) { value = value * 256 + b[at + i]; ones = ones && b[at + i] === 0xff; }
  return { value, length, unknown: ones };
}
const find = (b: Uint8Array, id: number[], from: number, to: number) => { for (let i = from; i <= to - id.length; i += 1) if (id.every((x, k) => b[i + k] === x)) return i; return -1; };
const size8 = (n: number) => { const out = new Uint8Array(8); out[0] = 0x01; for (let i = 7; i > 0; i -= 1) { out[i] = n % 256; n = Math.floor(n / 256); } return out; };

/** The first bytes of the file with the length written in, or null when there is nothing to do (it has one, or it is not a live webm). */
export function withDuration(head: Uint8Array, seconds: number): Uint8Array | null {
  const segment = find(head, SEGMENT, 0, Math.min(head.length, 256)), info = segment < 0 ? -1 : find(head, INFO, segment, Math.min(head.length, 4096));
  if (info < 0) return null;
  const whole = readSize(head, segment + 4), size = readSize(head, info + 4);
  if (!whole?.unknown || !size || size.unknown) return null;
  const from = info + 4 + size.length, to = from + size.value;
  if (to > head.length) return null;
  const old = find(head, DURATION, from, to), field = new Uint8Array(11);
  field.set([...DURATION, 0x88]);
  new DataView(field.buffer).setFloat64(3, seconds * 1000);
  // Some browsers leave the field there with a zero.
  const before = old < 0 ? head.subarray(from, to) : new Uint8Array([...head.subarray(from, old), ...head.subarray(old + 3 + (head[old + 2] & 0x7f), to)]);
  const out = new Uint8Array(info + 4 + 8 + before.length + field.length + (head.length - to));
  let at = 0;
  for (const part of [head.subarray(0, info + 4), size8(before.length + field.length), before, field, head.subarray(to)]) { out.set(part, at); at += part.length; }
  return out;
}
