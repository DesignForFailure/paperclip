declare module "content-disposition-v1" {
  // content-disposition 1.x: a function that returns the header value (type "attachment" by default).
  export default function contentDisposition(
    filename?: string,
    options?: { type?: string; fallback?: string | boolean },
  ): string;
}
