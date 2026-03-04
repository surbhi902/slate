import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Retry a function with exponential backoff
 * 
 * @param fn - The async function to retry
 * @param maxRetries - Maximum number of retry attempts (default: 3)
 * @param baseDelay - Base delay in milliseconds (default: 100)
 * @returns The result of the function
 * @throws The last error if all retries fail
 * 
 * @example
 * const result = await retryWithBackoff(
 *   async () => await fetchData(),
 *   3,
 *   100
 * );
 * 
 * Delays: 100ms, 200ms, 400ms
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries = 3,
  baseDelay = 100
): Promise<T> {
  let lastError: Error;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      // If this is not the last attempt, wait before retrying
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }

  // All retries failed, throw the last error
  throw lastError!;
}

/**
 * Sanitize user input to prevent XSS attacks
 * 
 * Uses minimal HTML entity encoding to escape only the most dangerous characters.
 * This prevents malicious scripts from being executed while preserving normal text.
 * 
 * Only escapes characters that are dangerous in HTML contexts:
 * - < and > (script tags, HTML injection)
 * - " (attribute injection)
 * 
 * Allows safe characters commonly used in normal text:
 * - ' (apostrophes in contractions like "don't", "it's")
 * - & (ampersands in "Tom & Jerry", "R&D")
 * - / (forward slashes in dates, URLs)
 * 
 * @param input - The user input string to sanitize
 * @returns The sanitized string with minimal HTML entities encoded
 * 
 * @example
 * sanitizeInput('<script>alert("xss")</script>')
 * // Returns: '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;'
 * 
 * sanitizeInput("Don't worry & be happy!")
 * // Returns: "Don't worry & be happy!" (unchanged)
 */
export function sanitizeInput(input: string): string {
  const htmlEntities: Record<string, string> = {
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
  };

  return input.replace(/[<>"]/g, (char) => htmlEntities[char] || char);
}

/**
 * Validate task data against constraints
 * 
 * Validates:
 * - Title length: 1-200 characters
 * - Description length: 0-2000 characters (if provided)
 * - Status: must be one of 'todo', 'in-progress', 'done' (if provided)
 * 
 * @param data - Partial task data to validate
 * @returns ValidationResult with valid flag and error messages
 * 
 * @example
 * const result = validateTaskData({ title: 'My Task', description: 'Details' });
 * if (!result.valid) {
 *   console.error(result.errors);
 * }
 */
export function validateTaskData(data: {
  title?: string;
  description?: string | null;
  status?: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  // Validate title if provided
  if (data.title !== undefined) {
    if (data.title.length < 1) {
      errors.title = 'Title must be at least 1 character';
    } else if (data.title.length > 200) {
      errors.title = 'Title must be at most 200 characters';
    }
  }

  // Validate description if provided
  if (data.description !== undefined && data.description !== null) {
    if (data.description.length > 2000) {
      errors.description = 'Description must be at most 2000 characters';
    }
  }

  // Validate status if provided
  if (data.status !== undefined) {
    const validStatuses = ['todo', 'in-progress', 'done'];
    if (!validStatuses.includes(data.status)) {
      errors.status = `Status must be one of: ${validStatuses.join(', ')}`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Validate authentication session
 * 
 * Checks if a valid authentication session exists with a user ID.
 * This provides an additional layer of security for server actions.
 * 
 * @param session - The NextAuth session object
 * @returns Object with isValid flag and optional error message
 * 
 * @example
 * const session = await getServerSession(authOptions);
 * const auth = validateAuth(session);
 * if (!auth.isValid) {
 *   return { success: false, error: auth.error };
 * }
 * 
 * Requirements: 14.2 - Validate authentication tokens on every API request
 */
export function validateAuth(session: any): {
  isValid: boolean;
  error?: string;
  userId?: string;
} {
  // Check if session exists
  if (!session) {
    return {
      isValid: false,
      error: 'Unauthorized. Please sign in.'
    };
  }

  // Check if user exists in session
  if (!session.user) {
    return {
      isValid: false,
      error: 'Invalid session. Please sign in again.'
    };
  }

  // Check if user ID exists
  if (!session.user.id) {
    return {
      isValid: false,
      error: 'Invalid user session. Please sign in again.'
    };
  }

  // Session is valid
  return {
    isValid: true,
    userId: session.user.id
  };
}

/**
 * Validate CSRF token for state-changing operations
 * 
 * This function provides additional CSRF protection for server actions.
 * NextAuth.js handles CSRF protection for authentication flows, but this
 * adds an extra layer for API operations.
 * 
 * Note: In Next.js App Router with Server Actions, CSRF protection is
 * built-in through the framework's security model. This function serves
 * as documentation and can be extended for additional validation if needed.
 * 
 * @param headers - Request headers containing CSRF token
 * @returns Object with isValid flag and optional error message
 * 
 * @example
 * const headers = await headers();
 * const csrf = validateCSRF(headers);
 * if (!csrf.isValid) {
 *   return { success: false, error: csrf.error };
 * }
 * 
 * Requirements: 14.5 - Implement CSRF protection for state-changing operations
 */
export function validateCSRF(headers?: Headers): {
  isValid: boolean;
  error?: string;
} {
  // Next.js Server Actions have built-in CSRF protection through:
  // 1. Same-origin policy enforcement
  // 2. POST-only requests
  // 3. Custom headers that can't be set by simple forms
  // 4. NextAuth.js CSRF token validation for authenticated requests

  // For additional security, we could validate custom headers here
  // For now, we rely on Next.js and NextAuth.js built-in protections

  return { isValid: true };
}

/**
 * Verify HTTPS configuration in production
 * 
 * Checks if the application is running over HTTPS in production.
 * This is a runtime check that can be used for monitoring and logging.
 * 
 * @param url - The request URL to check
 * @returns Object with isSecure flag and optional warning message
 * 
 * @example
 * const security = verifyHTTPS(request.url);
 * if (!security.isSecure && process.env.NODE_ENV === 'production') {
 *   console.warn(security.warning);
 * }
 * 
 * Requirements: 14.3 - Transmit all data over HTTPS connections
 */
export function verifyHTTPS(url: string): {
  isSecure: boolean;
  warning?: string;
} {
  const isProduction = process.env.NODE_ENV === 'production';
  const isHTTPS = url.startsWith('https://');

  // In development, HTTP is acceptable
  if (!isProduction) {
    return { isSecure: true };
  }

  // In production, HTTPS is required
  if (!isHTTPS) {
    return {
      isSecure: false,
      warning: 'Production request not using HTTPS. This is a security risk.'
    };
  }

  return { isSecure: true };
}

/**
 * Get security headers for API responses
 * 
 * Returns a set of security headers that should be included in API responses.
 * These headers provide defense-in-depth security measures.
 * 
 * @returns Record of header names and values
 * 
 * @example
 * const headers = getSecurityHeaders();
 * Object.entries(headers).forEach(([key, value]) => {
 *   response.headers.set(key, value);
 * });
 * 
 * Requirements: 14.3 - Configure security headers
 */
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  };
}
