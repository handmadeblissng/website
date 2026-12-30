export type FieldErrors<T extends string = string> = Partial<Record<T, string>>;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-Z][a-zA-Z\s'.-]{1,59}$/;
const UPI_REGEX = /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}$/;
const INDIAN_PIN_REGEX = /^[1-9][0-9]{5}$/;

export function validateEmail(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Email address is required.';
  if (!EMAIL_REGEX.test(v)) return 'Please enter a valid email address (e.g., name@example.com).';
  return undefined;
}

export function validateFullName(value: string, label = 'Full name'): string | undefined {
  const v = value.trim();
  if (!v) return `${label} is required.`;
  if (v.length < 2) return `${label} must be at least 2 characters.`;
  if (!NAME_REGEX.test(v)) return `${label} should contain only letters and spaces.`;
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!value.trim()) return 'Mobile number is required.';
  // Support 10-digit Indian mobile numbers or +91 prefixed 12-digit numbers
  const stripped = digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits;
  if (!/^[6-9]\d{9}$/.test(stripped) && (digits.length < 10 || digits.length > 13)) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }
  return undefined;
}

export function validatePassword(value: string, strict = true): string | undefined {
  if (!value) return 'Password is required.';
  if (value.length < 6) return 'Password must be at least 6 characters.';
  if (strict) {
    if (!/[A-Za-z]/.test(value)) return 'Password must include at least one letter.';
    if (!/\d/.test(value)) return 'Password must include at least one number.';
  }
  return undefined;
}

export function validateConfirmPassword(password: string, confirm: string): string | undefined {
  if (!confirm) return 'Please confirm your password.';
  if (password !== confirm) return 'Passwords do not match.';
  return undefined;
}

export function validateRequired(value: string, label: string, min = 2): string | undefined {
  const v = value.trim();
  if (!v) return `${label} is required.`;
  if (v.length < min) return `${label} must be at least ${min} characters.`;
  return undefined;
}

export function validatePostalCode(value: string): string | undefined {
  const v = value.replace(/\s/g, '');
  if (!v) return 'PIN code is required.';
  if (!INDIAN_PIN_REGEX.test(v)) {
    return 'Enter a valid 6-digit Indian PIN code (e.g., 411001).';
  }
  return undefined;
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function luhnCheck(num: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = num.length - 1; i >= 0; i--) {
    let digit = parseInt(num.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function validateCardNumber(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'Card number is required.';
  if (digits.length < 13 || digits.length > 16) {
    return 'Card number must be 13–16 digits.';
  }
  if (!luhnCheck(digits)) {
    return 'Invalid card number. Please check the digits.';
  }
  return undefined;
}

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 4);
  if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return digits;
}

export function validateExpiry(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'Expiry date is required.';
  const match = /^(\d{2})\/(\d{2})$/.exec(v);
  if (!match) return 'Use MM/YY format.';
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  if (month < 1 || month > 12) return 'Month must be between 01 and 12.';
  const now = new Date();
  const expEnd = new Date(year, month, 0, 23, 59, 59);
  if (expEnd < now) return 'Card has expired.';
  return undefined;
}

export function validateCvv(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'CVV is required.';
  if (digits.length < 3 || digits.length > 4) return 'CVV must be 3 or 4 digits.';
  return undefined;
}

export function validateUpi(value: string): string | undefined {
  const v = value.trim();
  if (!v) return 'UPI ID is required.';
  if (!UPI_REGEX.test(v)) return 'Enter a valid UPI ID (e.g., name@okaxis).';
  return undefined;
}

export function validateUtr(value: string): string | undefined {
  const v = value.replace(/\s+/g, '').trim();
  if (!v) return 'UTR / Transaction Reference number is required.';
  if (!/^[A-Za-z0-9]{12,22}$/.test(v)) {
    return 'Enter a valid UTR / UPI Ref. No. (12–22 digits or letters, e.g., 412345678901).';
  }
  return undefined;
}

export function getPasswordStrength(password: string): {
  score: number;
  label: string;
} {
  if (!password) return { score: 0, label: '' };
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { score: 1, label: 'Weak' };
  if (score === 2) return { score: 2, label: 'Fair' };
  if (score === 3) return { score: 3, label: 'Good' };
  return { score: 4, label: 'Strong' };
}
