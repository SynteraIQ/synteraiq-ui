type Stored<T> = { value: T; expiresAt?: number }; // epoch ms

export const safeStorage = {
    get<T = string>(key: string): T | null {
      try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
  
        try {
          const parsed = JSON.parse(raw) as Stored<T> | T;
          if (parsed && typeof parsed === "object" && "value" in (parsed as any)) {
            const { value, expiresAt } = parsed as Stored<T>;
            if (expiresAt && Date.now() > expiresAt) {
              localStorage.removeItem(key);
              return null;
            }
            return value as T;
          }
          return parsed as T;
        } catch {
          return raw as unknown as T; // plain string fallback
        }
      } catch {
        return null;
      }
    },
  
    set<T>(key: string, value: T, maxAgeSeconds?: number) {
      try {
        const record: Stored<T> = {
          value,
          ...(maxAgeSeconds ? { expiresAt: Date.now() + maxAgeSeconds * 1000 } : {}),
        };
        localStorage.setItem(key, JSON.stringify(record));
      } catch {
        // ignore quota/privacy errors
      }
    },
  
    remove(key: string) {
      try {
        localStorage.removeItem(key);
      } catch {
        // noop
      }
    },
  };