export const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";
const KEY = "pp_web_session";

export interface WebUser { id: string; phone: string; name: string | null; language?: string }
export interface WebSession { token: string; refreshToken: string | null; user: WebUser }

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

const read = (): WebSession | null => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as WebSession) : null;
  } catch {
    return null;
  }
};
export const sessionStore = {
  read,
  write(s: WebSession | null) {
    try {
      if (s) localStorage.setItem(KEY, JSON.stringify(s));
      else localStorage.removeItem(KEY);
    } catch {
      /* private mode */
    }
    window.dispatchEvent(new Event("pp-session"));
  },
};

let refreshing: Promise<string | null> | null = null;
/** The access token lives 15 minutes: trade the refresh token for a new pair once, then retry. */
function renew(): Promise<string | null> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    const s = read();
    if (!s?.refreshToken) {
      sessionStore.write(null);
      return null;
    }
    try {
      const res = await fetch(`${API}/api/v1/auth/refresh`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ refreshToken: s.refreshToken }) });
      if (!res.ok) throw new Error("refresh");
      const t = (await res.json()) as { accessToken: string; refreshToken: string };
      sessionStore.write({ ...s, token: t.accessToken, refreshToken: t.refreshToken });
      return t.accessToken;
    } catch {
      sessionStore.write(null);
      return null;
    } finally {
      setTimeout(() => { refreshing = null; }, 0);
    }
  })();
  return refreshing;
}

async function call<T>(path: string, init: RequestInit & { auth?: boolean; retried?: boolean; token?: string } = {}): Promise<T> {
  const { auth, retried, token, ...rest } = init;
  const tok = token ?? (auth ? read()?.token : undefined);
  let res: Response;
  try {
    res = await fetch(`${API}/api/v1${path}`, { ...rest, headers: { "Content-Type": "application/json", ...(tok ? { Authorization: `Bearer ${tok}` } : {}), ...rest.headers } });
  } catch {
    throw new ApiError("We cannot reach the shop right now. Please check your connection and try again.", 0);
  }
  if (res.status === 401 && auth && !retried) {
    const fresh = await renew();
    if (fresh) return call<T>(path, { ...init, token: fresh, retried: true });
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const raw = Array.isArray(body?.message) ? body.message.join(", ") : body?.message;
    throw new ApiError((typeof raw === "string" ? raw : raw?.message) || `Something went wrong (${res.status})`, res.status);
  }
  return body as T;
}

/** Public calls need no login; `mine` calls send the customer's token. */
export const api = {
  get: <T>(path: string) => call<T>(path),
  post: <T>(path: string, body: unknown) => call<T>(path, { method: "POST", body: JSON.stringify(body) }),
  mine: {
    get: <T>(path: string) => call<T>(path, { auth: true }),
    post: <T>(path: string, body: unknown, headers?: Record<string, string>) => call<T>(path, { method: "POST", body: JSON.stringify(body), auth: true, headers }),
    put: <T>(path: string, body: unknown) => call<T>(path, { method: "PUT", body: JSON.stringify(body), auth: true }),
    patch: <T>(path: string, body: unknown) => call<T>(path, { method: "PATCH", body: JSON.stringify(body), auth: true }),
    del: <T>(path: string) => call<T>(path, { method: "DELETE", auth: true }),
  },
};

export const requestOtp = (phone: string) => api.post<{ sent: boolean }>("/auth/otp/request", { phone });
export async function verifyOtp(phone: string, code: string): Promise<WebSession> {
  const r = await api.post<{ accessToken: string; refreshToken: string; user: WebUser & { role: string } }>("/auth/otp/verify", { phone, code });
  return { token: r.accessToken, refreshToken: r.refreshToken, user: { id: r.user.id, phone: r.user.phone, name: r.user.name, language: r.user.language } };
}
