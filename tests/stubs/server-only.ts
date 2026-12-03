// Vitest runs outside the Next.js bundler, which normally aliases `server-only`.
// Stubbing it keeps server modules importable in route handler tests.
export {};
