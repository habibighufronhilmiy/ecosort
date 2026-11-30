import 'server-only';

export function stripDataUrl(base64: string): string {
  return base64.replace(/^data:image\/[a-zA-Z]+;base64,/, '');
}

export function isValidBase64(base64: string): boolean {
  const clean = stripDataUrl(base64);
  return clean.length > 0 && clean.length < 8_000_000;
}