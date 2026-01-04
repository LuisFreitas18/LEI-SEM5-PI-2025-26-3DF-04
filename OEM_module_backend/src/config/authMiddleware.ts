import { FastifyReply, FastifyRequest } from "fastify";
import jwt from "jsonwebtoken";
import axios from "axios";
import { UserRole } from "../Interfaces/User";

// Add type declaration for the user property
declare module "fastify" {
  interface FastifyRequest {
    user?: {
      id: string;
      email?: string;
      role: UserRole;
      roles?: string[];
      [key: string]: any;
    };
  }
}

// Interface for decoded JWT payload
interface DecodedToken {
  iss?: string;
  sub?: string;
  [key: string]: any;
}

// Interface for Auth0 userinfo response
interface Auth0UserInfo {
  sub: string;
  email?: string;
  [key: string]: any;
}

// Interface for .NET API user response
interface DotNetUserResponse {
  id: string;
  email?: string;
  role?: string;
  roles?: string[];
  [key: string]: any;
}

// Environment variables with fallbacks
const AUTH0_DOMAIN = process.env.AUTH0_DOMAIN || 'dev-u13rfe31lcdkg5xx.us.auth0.com';
const AUTH0_AUDIENCE = process.env.AUTH0_AUDIENCE || 'https://port-management-api';
const DOTNET_API_URL = process.env.DOTNET_API_URL || 'http://localhost:5000';

// UserInfo cache to reduce Auth0 API calls and avoid rate limiting
interface CachedUserInfo {
  data: Auth0UserInfo;
  timestamp: number;
  token: string; // Store token hash to invalidate cache on token change
}

class UserInfoCache {
  private cache = new Map<string, CachedUserInfo>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_CACHE_SIZE = 1000;

  private getTokenHash(token: string): string {
    // Simple hash to avoid storing full tokens
    return token.substring(0, 20) + token.substring(token.length - 20);
  }

  get(token: string): Auth0UserInfo | null {
    const tokenHash = this.getTokenHash(token);
    const cached = this.cache.get(tokenHash);
    
    if (!cached) return null;
    
    const isExpired = Date.now() - cached.timestamp > this.CACHE_DURATION;
    if (isExpired) {
      this.cache.delete(tokenHash);
      return null;
    }
    
    return cached.data;
  }

  set(token: string, data: Auth0UserInfo): void {
    const tokenHash = this.getTokenHash(token);
    
    // Prevent memory leak by limiting cache size
    if (this.cache.size >= this.MAX_CACHE_SIZE) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
    
    this.cache.set(tokenHash, {
      data,
      timestamp: Date.now(),
      token: tokenHash
    });
  }

  clear(): void {
    this.cache.clear();
  }
}

const userInfoCache = new UserInfoCache();

// Rate limit handling with exponential backoff
async function callAuth0WithRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
  baseDelay = 1000
): Promise<T> {
  let lastError: any;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Check if it's a rate limit error (429)
      if (error.response?.status === 429) {
        const resetTime = error.response.headers['x-ratelimit-reset'];
        const remainingRetries = maxRetries - attempt;
        
        if (remainingRetries > 0) {
          let waitTime: number;
          
          if (resetTime) {
            // Wait until rate limit resets
            waitTime = Math.max(
              (parseInt(resetTime) * 1000 - Date.now()),
              0
            );
          } else {
            // Exponential backoff: 1s, 2s, 4s...
            waitTime = baseDelay * Math.pow(2, attempt);
          }
          
          // Cap wait time at 30 seconds
          waitTime = Math.min(waitTime, 30000);
          
          console.warn(
            `⚠️ Auth0 rate limit hit (429). Waiting ${waitTime}ms before retry ${attempt + 1}/${maxRetries}...`
          );
          
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue;
        }
      }
      
      // For other errors or no retries left, throw
      throw error;
    }
  }
  
  throw lastError;
}

export const authorize = (allowedRoles: string[]) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // If toggle is set to disable authorization, skip checks
      if (process.env.DISABLE_AUTHORIZATION_JWT === 'true') {
        // Inject a mock user to avoid breaking the Service
        request.user = { 
          id: 'dev-id', 
          role: UserRole.Administrator, 
          email: 'dev@example.com',
          roles: [UserRole.Administrator]
        };
        return;
      }

      // Extract token from Authorization header
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        console.error('Authorization error: No token provided');
        return reply.status(401).send({ message: 'Authentication required: No token provided.' });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // Decode JWT without verification to check issuer
      let decoded: DecodedToken;
      try {
        decoded = jwt.decode(token) as DecodedToken;
        if (!decoded) {
          console.error('Authorization error: Invalid token format');
          return reply.status(401).send({ message: 'Authentication failed: Invalid token format.' });
        }
      } catch (error) {
        console.error('Authorization error: Failed to decode token', error);
        return reply.status(401).send({ message: 'Authentication failed: Invalid token.' });
      }

      // Check if token is from Auth0
      const isAuth0Token = decoded.iss && decoded.iss.includes('auth0.com');
      
      if (!isAuth0Token) {
        console.error('Authorization error: Token is not from Auth0');
        return reply.status(401).send({ message: 'Authentication failed: Invalid token issuer.' });
      }

      // Check cache first to avoid rate limiting
      let auth0User: Auth0UserInfo | null = userInfoCache.get(token);
      
      if (auth0User) {
        console.log('✨ Using cached Auth0 user info for:', auth0User.sub);
      } else {
        // Validate token with Auth0 userinfo endpoint with retry logic
        try {
          auth0User = await callAuth0WithRetry(async () => {
            const userInfoResponse = await axios.get<Auth0UserInfo>(
              `https://${AUTH0_DOMAIN}/userinfo`,
              {
                headers: {
                  Authorization: `Bearer ${token}`
                },
                timeout: 5000 // 5 second timeout
              }
            );
            return userInfoResponse.data;
          });
          
          // Cache the successful response
          userInfoCache.set(token, auth0User);
        } catch (error: any) {
          // Log detailed error information
          if (error.response?.status === 429) {
            console.error('❌ Auth0 rate limit exceeded (429). Consider upgrading Auth0 plan or reducing requests.');
            console.error('   Rate limit info:', {
              limit: error.response.headers['x-ratelimit-limit'],
              remaining: error.response.headers['x-ratelimit-remaining'],
              reset: new Date(parseInt(error.response.headers['x-ratelimit-reset']) * 1000).toISOString()
            });
            return reply.status(503).send({ 
              message: 'Service temporarily unavailable. Auth0 rate limit exceeded. Please try again in a few moments.',
              retryAfter: error.response.headers['x-ratelimit-reset']
            });
          }
          
          console.error('Authorization error: Auth0 token validation failed', 
            error.response?.status, 
            error.response?.data || error.message
          );
          return reply.status(401).send({ message: 'Authentication failed: Invalid or expired token.' });
        }
      }

      // Extract userId from Auth0 response
      const userId = auth0User.sub;
      if (!userId) {
        console.error('Authorization error: No user ID in Auth0 response');
        return reply.status(401).send({ message: 'Authentication failed: Invalid user data.' });
      }

      // Extract user roles from JWT token payload
      // Check multiple possible claim locations
      const userRoles: string[] = 
        decoded['roles'] || 
        decoded['https://port-management/roles'] ||
        decoded['https://port-management-api/roles'] ||
        decoded['https://lei-sem5-pi-2025-26-3df-04-api.com/roles'] ||
        decoded['permissions'] ||
        [];
      
      console.log('📋 Roles extracted from token:', userRoles);
      
      if (userRoles.length === 0) {
        console.warn('⚠️ No roles found in token for user:', userId);
        console.warn('⚠️ Token claims:', Object.keys(decoded).join(', '));
      }

      const userRole = userRoles.length > 0 ? userRoles[0] : null;

      // Check if user has any of the required roles
      const hasRequiredRole = allowedRoles.some(allowedRole => 
        userRoles.includes(allowedRole) || userRole === allowedRole
      );

      if (!hasRequiredRole) {
        console.error(`Authorization error: User ${userId} does not have required role. User roles: ${userRoles.join(', ')}, Required: ${allowedRoles.join(', ')}`);
        return reply.status(403).send({ message: 'Access denied: your role does not permit this action.' });
      }

      // Attach user info to request object
      (request as any).user = {
        id: userId,
        email: auth0User.email,
        role: userRole as UserRole,
        roles: userRoles
      };
      
      console.log('✅ User authorized:', userId, 'Role:', userRole);

      // Authorization successful, continue to route handler
    } catch (error) {
      console.error('Unexpected authorization error:', error);
      return reply.status(500).send({ message: 'Internal server error during authentication.' });
    }
  };
};