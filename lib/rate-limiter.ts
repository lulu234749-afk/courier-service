// lib/rate-limiter.ts
import { NextRequest } from 'next/server';

// 🔹 Extend the global interface to add type safety
declare global {
  var rateLimitStore: Map<string, RateLimitRecord> | undefined;
}

// 🔹 Interface for rate limit records
interface RateLimitRecord {
  count: number;
  resetTime: number;
  lastHit: number;
}

// 🔹 Configuration interface for rate limiter
interface RateLimiterConfig {
  windowMs: number;
  maxRequests: number;
  message?: string;
  statusCode?: number;
}

class RateLimiter {
  private windowMs: number;
  private maxRequests: number;
  private message: string;
  private statusCode: number;

  constructor(config: RateLimiterConfig = {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    message: 'Too many requests, please try again later.',
    statusCode: 429
  }) {
    this.windowMs = config.windowMs;
    this.maxRequests = config.maxRequests;
    this.message = config.message || 'Too many requests, please try again later.';
    this.statusCode = config.statusCode || 429;
  }

  // 🔹 Get IP address from request headers with multiple fallback options
  private getIP(request: NextRequest): string {
    // Try multiple headers for proxy support
    const forwarded = request.headers.get('x-forwarded-for');
    const realIP = request.headers.get('x-real-ip');
    const cfConnectingIP = request.headers.get('cf-connecting-ip'); // Cloudflare
    
    const ip = forwarded?.split(',')[0]?.trim() || 
               realIP?.trim() || 
               cfConnectingIP?.trim() || 
               'unknown';
    
    // 🔹 Sanitize IP to prevent injection attacks
    return ip.replace(/[^a-zA-Z0-9.:]/g, '');
  }

  // 🔹 Check rate limit with improved performance and security
  async check(request: NextRequest): Promise<{
    allowed: boolean;
    resetTime?: number;
    remaining?: number;
    retryAfter?: number;
  }> {
    const ip = this.getIP(request);
    
    // 🔹 Validate IP address format to prevent storage abuse
    if (!this.isValidIP(ip)) {
      return { 
        allowed: false, 
        resetTime: Date.now() + this.windowMs,
        retryAfter: this.windowMs 
      };
    }

    const key = `rate_limit:${ip}`;
    
    // 🔹 Initialize global store if not exists (with proper typing)
    if (!global.rateLimitStore) {
      global.rateLimitStore = new Map<string, RateLimitRecord>();
    }

    const store = global.rateLimitStore;
    const now = Date.now();
    const record = store.get(key);

    if (!record) {
      // 🔹 Create new record
      const newRecord: RateLimitRecord = {
        count: 1,
        resetTime: now + this.windowMs,
        lastHit: now
      };
      store.set(key, newRecord);
      
      return { 
        allowed: true, 
        remaining: this.maxRequests - 1,
        retryAfter: 0
      };
    }

    // 🔹 Check if window has expired
    if (now > record.resetTime) {
      const updatedRecord: RateLimitRecord = {
        count: 1,
        resetTime: now + this.windowMs,
        lastHit: now
      };
      store.set(key, updatedRecord);
      
      return { 
        allowed: true, 
        remaining: this.maxRequests - 1,
        retryAfter: 0
      };
    }

    // 🔹 Check if max requests exceeded
    if (record.count >= this.maxRequests) {
      return { 
        allowed: false, 
        resetTime: record.resetTime,
        remaining: 0,
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      };
    }

    // 🔹 Increment count and update last hit
    const updatedRecord: RateLimitRecord = {
      count: record.count + 1,
      resetTime: record.resetTime,
      lastHit: now
    };
    store.set(key, updatedRecord);

    return { 
      allowed: true,
      remaining: this.maxRequests - (record.count + 1),
      retryAfter: 0
    };
  }

  // 🔹 Validate IP address format
  private isValidIP(ip: string): boolean {
    if (ip === 'unknown') return false;
    
    // 🔹 IPv4 validation
    const ipv4Regex = /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
    
    // 🔹 IPv6 validation (simplified)
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$|^::1$|^::$/;
    
    // 🔹 Localhost and private addresses
    const localhostRegex = /^(localhost|127\.0\.0\.1|::1)$/;
    
    return ipv4Regex.test(ip) || ipv6Regex.test(ip) || localhostRegex.test(ip);
  }

  // 🔹 Get rate limit information without incrementing count
  async getRateLimitInfo(request: NextRequest): Promise<{
    remaining: number;
    resetTime: number;
    retryAfter: number;
  }> {
    const ip = this.getIP(request);
    const key = `rate_limit:${ip}`;
    
    if (!global.rateLimitStore) {
      return {
        remaining: this.maxRequests,
        resetTime: Date.now() + this.windowMs,
        retryAfter: 0
      };
    }

    const store = global.rateLimitStore;
    const now = Date.now();
    const record = store.get(key);

    if (!record) {
      return {
        remaining: this.maxRequests,
        resetTime: now + this.windowMs,
        retryAfter: 0
      };
    }

    if (now > record.resetTime) {
      return {
        remaining: this.maxRequests,
        resetTime: now + this.windowMs,
        retryAfter: 0
      };
    }

    return {
      remaining: Math.max(0, this.maxRequests - record.count),
      resetTime: record.resetTime,
      retryAfter: Math.ceil((record.resetTime - now) / 1000)
    };
  }

  // 🔹 Clear expired records to prevent memory leaks
  cleanup(): void {
    if (!global.rateLimitStore) return;

    const store = global.rateLimitStore;
    const now = Date.now();
    
    for (const [key, record] of store.entries()) {
      if (now > record.resetTime) {
        store.delete(key);
      }
    }
  }

  // 🔹 Get current store size for monitoring
  getStoreSize(): number {
    return global.rateLimitStore ? global.rateLimitStore.size : 0;
  }
}

// 🔹 Initialize rate limiter with default configuration
export const rateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 100,
  message: 'Too many requests, please try again later.',
  statusCode: 429
});

// 🔹 Alternative configurations for different endpoints
export const apiRateLimiter = new RateLimiter({
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 30,
  message: 'API rate limit exceeded',
  statusCode: 429
});

export const authRateLimiter = new RateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5, // Lower limit for auth endpoints
  message: 'Too many authentication attempts',
  statusCode: 429
});