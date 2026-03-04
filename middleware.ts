import { withAuth } from 'next-auth/middleware';
import { NextResponse } from 'next/server';
import { getSecurityHeaders, verifyHTTPS } from '@/lib/utils';

/**
 * Middleware for authentication token validation and security
 * 
 * This middleware protects routes by validating authentication tokens
 * on all requests to protected paths. Returns 401 for invalid tokens.
 * Also adds security headers and verifies HTTPS in production.
 * 
 * Protected paths:
 * - /dashboard/* - Main application routes
 * - /api/tasks/* - Task API endpoints (if any)
 * 
 * Public paths:
 * - / - Landing/sign-in page
 * - /api/auth/* - NextAuth authentication endpoints
 * 
 * Requirements: 
 * - 14.2 - Validate authentication tokens on every API request
 * - 14.3 - Transmit all data over HTTPS connections
 */
export default withAuth(
    function middleware(req) {
        // Verify HTTPS in production
        const httpsCheck = verifyHTTPS(req.url);
        if (!httpsCheck.isSecure) {
            console.warn(httpsCheck.warning);
        }

        // Create response with security headers
        const response = NextResponse.next();

        // Add security headers to response
        const securityHeaders = getSecurityHeaders();
        Object.entries(securityHeaders).forEach(([key, value]) => {
            response.headers.set(key, value);
        });

        return response;
    },
    {
        callbacks: {
            authorized: ({ token }) => {
                // Return true if token exists and is valid
                // withAuth will automatically return 401 if this returns false
                return !!token;
            },
        },
        pages: {
            signIn: '/',
        },
    }
);

/**
 * Configure which routes require authentication
 * 
 * Matcher patterns:
 * - /dashboard/:path* - All dashboard routes
 * - /api/tasks/:path* - Task API endpoints (future-proofing)
 */
export const config = {
    matcher: [
        '/dashboard/:path*',
        '/api/tasks/:path*',
    ],
};
