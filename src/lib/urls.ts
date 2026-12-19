const configured = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
if (
  configured !== "" &&
  !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(configured)
) {
  throw new Error(
    "NEXT_PUBLIC_BASE_PATH must be empty or a slash-prefixed path without trailing slash",
  );
}
export const basePath = configured;
export function publicUrl(url: string): string {
  return url.startsWith("/") && !url.startsWith("//")
    ? `${basePath}${url}`
    : url;
}
