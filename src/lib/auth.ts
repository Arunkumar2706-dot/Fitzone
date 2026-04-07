const VALID_USER = { email: "admin@fitzone.com", password: "fitzone123" };

export function login(email: string, password: string): boolean {
  if (email === VALID_USER.email && password === VALID_USER.password) {
    sessionStorage.setItem("fitzone_auth", "true");
    return true;
  }
  return false;
}

export function logout() {
  sessionStorage.removeItem("fitzone_auth");
}

export function isAuthenticated(): boolean {
  return sessionStorage.getItem("fitzone_auth") === "true";
}
