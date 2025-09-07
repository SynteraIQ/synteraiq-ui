import { z } from 'zod';

// Password validation schema
export const passwordSchema = z.string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

// Password strength calculation
export type PasswordStrength = 'weak' | 'medium' | 'strong' | 'very-strong';

export interface PasswordStrengthResult {
  strength: PasswordStrength;
  score: number;
  feedback: string[];
}

export function calculatePasswordStrength(password: string): PasswordStrengthResult {
  let score = 0;
  const feedback: string[] = [];

  // Length check
  if (password.length >= 8) score += 20;
  if (password.length >= 12) score += 10;
  if (password.length >= 16) score += 10;

  // Character variety checks
  if (/[a-z]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add lowercase letters');
  }

  if (/[A-Z]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add uppercase letters');
  }

  if (/[0-9]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add numbers');
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    score += 15;
  } else {
    feedback.push('Add special characters');
  }

  // Check for common patterns
  if (!/(.)\1{2,}/.test(password)) {
    // No repeated characters
    score += 10;
  } else {
    feedback.push('Avoid repeated characters');
  }

  // Determine strength
  let strength: PasswordStrength;
  if (score < 40) {
    strength = 'weak';
    if (feedback.length === 0) feedback.push('Password is too weak');
  } else if (score < 60) {
    strength = 'medium';
    if (feedback.length === 0) feedback.push('Consider making your password stronger');
  } else if (score < 80) {
    strength = 'strong';
    if (feedback.length === 0) feedback.push('Good password!');
  } else {
    strength = 'very-strong';
    if (feedback.length === 0) feedback.push('Excellent password!');
  }

  return {
    strength,
    score: Math.min(score, 100),
    feedback
  };
}

// Email validation
export const emailSchema = z.string()
  .email('Please enter a valid email address')
  .toLowerCase()
  .refine(
    (email) => {
      // Check for disposable email domains
      const disposableDomains = [
        'tempmail.com',
        'throwaway.email',
        'guerrillamail.com',
        '10minutemail.com',
        'mailinator.com'
      ];
      const domain = email.split('@')[1];
      return !disposableDomains.includes(domain);
    },
    { message: 'Please use a permanent email address' }
  );

// Full signup validation schema
export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  first_name: z.string().min(1, "First name is required").max(50, "First name is too long"),
  last_name: z.string().min(1, "Last name is required").max(50, "Last name is too long"),
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  }
);

export type SignupFormData = z.infer<typeof signupSchema>;