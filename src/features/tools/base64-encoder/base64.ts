export class Base64Error extends Error {}

export function encodeBase64(text: string): string {
  try {
    return btoa(unescape(encodeURIComponent(text)));
  } catch {
    throw new Base64Error("Encoding failed.");
  }
}

export function decodeBase64(text: string): string {
  try {
    return decodeURIComponent(escape(atob(text)));
  } catch {
    throw new Base64Error("Invalid Base64 string.");
  }
}
