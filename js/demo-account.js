// Public recruiter preview account. These details are pre-filled on the login
// form and are intentionally visible in the browser. If the account does not
// exist yet, the first demo sign-in creates it automatically.
export const DEMO_ACCOUNT = Object.freeze({
  email: "recruiter@bluehour.app",
  password: "Bluehour2026!",
});

export function isDemoCredentials(email, password) {
  return (
    String(email || "").trim().toLowerCase() === DEMO_ACCOUNT.email &&
    String(password || "") === DEMO_ACCOUNT.password
  );
}
