import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';

// Define allowed status values for validation
const ALLOWED_STATUSES = ['active', 'inactive', 'banned'];

// Helper function to validate status
function isValidStatus(status: string): boolean {
  return ALLOWED_STATUSES.includes(status);
}

// Helper function to validate pagination parameters
function isValidPagination(limit: string, offset: string): boolean {
  const limitNum = parseInt(limit, 10);
  const offsetNum = parseInt(offset, 10);
  return (
    Number.isInteger(limitNum) &&
    limitNum > 0 &&
    limitNum <= 100 && // Max 100 per page
    Number.isInteger(offsetNum) &&
    offsetNum >= 0
  );
}

// Helper function to get current user from session
async function getCurrentUser() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get('session_id')?.value;

  if (!sessionId) {
    return null;
  }

  try {
    const [rows] = await pool.execute(
      'SELECT u.id, u.name, u.email, u.role FROM users u JOIN sessions s ON u.id = s.user_id WHERE s.session_id = ? AND s.expires_at > NOW()',
      [sessionId]
    );

    if (Array.isArray(rows) && rows.length > 0) {
      return rows[0] as { id: number; name: string; email: string; role: string };
    }
    return null;
  } catch (error) {
    console.error('Error fetching user from session:', error);
    return null;
  }
}

export async function GET(request: NextRequest) {
  // Get query parameters
  const url = new URL(request.url);
  const status = url.searchParams.get('status') || undefined;
  const limitParam = url.searchParams.get('limit') || '10';
  const offsetParam = url.searchParams.get('offset') || '0';

  // Validate query parameters
  if (status && !isValidStatus(status)) {
    return Response.json(
      { error: 'Invalid status. Must be one of: active, inactive, banned' },
      { status: 400 }
    );
  }

  if (!isValidPagination(limitParam, offsetParam)) {
    return Response.json(
      { error: 'Invalid pagination parameters. Limit must be 1-100, offset must be >= 0' },
      { status: 400 }
    );
  }

  const limit = parseInt(limitParam, 10);
  const offset = parseInt(offsetParam, 10);

  try {
    // Get current user from session
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return Response.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if current user is admin
    if (currentUser.role !== 'admin') {
      return Response.json(
        { error: 'Forbidden: Admin access required' },
        { status: 403 }
      );
    }

    // Build the query based on filters
    let query = 'SELECT id, name, email, role, status, last_login, created_at, updated_at FROM users';
    const queryParams: (string | number)[] = [];

    if (status) {
      query += ' WHERE status = ?';
      queryParams.push(status);
    }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(limit, offset);

    const [rows] = await pool.execute(query, queryParams);

    // Also get the total count for pagination
    let countQuery = 'SELECT COUNT(*) as total FROM users';
    const countParams: string[] = [];

    if (status) {
      countQuery += ' WHERE status = ?';
      countParams.push(status);
    }

    const [countResult] = await pool.execute(countQuery, countParams);
    const total = Array.isArray(countResult) && countResult[0] 
      ? (countResult[0] as { total: number }).total 
      : 0;

    return Response.json({
      users: Array.isArray(rows) ? rows : [],
      pagination: {
        total,
        limit,
        offset,
        hasNext: offset + limit < total,
      }
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}