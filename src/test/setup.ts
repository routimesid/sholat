// Provide a clean in-memory Storage polyfill for Node 26 + jsdom tests
// (Node 26 exposes an unconfigured globalThis.localStorage getter without --localstorage-file)
function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

const memLocal = createMemoryStorage();
const memSession = createMemoryStorage();

Object.defineProperty(globalThis, "localStorage", {
  value: memLocal,
  writable: true,
  configurable: true,
});
Object.defineProperty(globalThis, "sessionStorage", {
  value: memSession,
  writable: true,
  configurable: true,
});
if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", {
    value: memLocal,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(window, "sessionStorage", {
    value: memSession,
    writable: true,
    configurable: true,
  });
}
