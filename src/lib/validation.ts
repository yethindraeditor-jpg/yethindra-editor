export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().toLowerCase().slice(0, 160);
}

export function normalizeFullName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/\s+/g, " ").slice(0, 100);
}

export function validateFullName(name: string): string | null {
  if (!name) {
    return "Full Name is required.";
  }
  if (name.length < 2) {
    return "Full Name must be at least 2 characters.";
  }
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email) {
    return "Email Address is required.";
  }
  if (!EMAIL_REGEX.test(email)) {
    return "Please enter a valid Email Address (e.g. name@domain.com).";
  }
  return null;
}

export function validateRegistrationPassword(password: string): string | null {
  if (!password) {
    return "Password is required.";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  if (password.length > 128) {
    return "Password must be 128 characters or fewer.";
  }
  return null;
}
