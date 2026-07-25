// Demo authentication for local development
// This bypasses Supabase for testing purposes

export const DEMO_USER = {
  id: "demo-user-123",
  email: "demo@financetracker.local",
  full_name: "Demo User",
  currency: "USD",
  theme: "system" as const,
};

export const DEMO_CREDENTIALS = {
  email: "demo",
  password: "demo123",
};

export function checkDemoCredentials(email: string, password: string): boolean {
  return (
    (email === DEMO_CREDENTIALS.email || email === DEMO_USER.email) &&
    password === DEMO_CREDENTIALS.password
  );
}

export function setDemoSession(): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("demo_session", JSON.stringify(DEMO_USER));
  }
}

export function getDemoSession(): typeof DEMO_USER | null {
  if (typeof window !== "undefined") {
    const session = localStorage.getItem("demo_session");
    return session ? JSON.parse(session) : null;
  }
  return null;
}

export function clearDemoSession(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("demo_session");
  }
}

export function isDemoMode(): boolean {
  if (typeof window !== "undefined") {
    return localStorage.getItem("demo_session") !== null;
  }
  return false;
}
