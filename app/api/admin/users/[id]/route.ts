import { NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';

// Define allowed status values for validation
const ALLOWED_STATUSES = ['active', 'inactive', 'banned'];

// Helper function to validate status
function isValidStatus(status: string): boolean {
  return ALLOWED_STATUSES.includes(status);
}

// Helper function to validate user ID
function isValidUserId(id: string): boolean {
  const numId = parseInt(id, 10);
  return Number.isInteger(numId) && numId > 0;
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

// Helper function to log audit actions
async function logAuditAction(adminId: number, action: string, targetId: number, details: string) {
  try {
    await pool.execute(
      'INSERT INTO audit_logs (admin_id, action, target_id, details, timestamp) VALUES (?, ?, ?, ?, NOW())',
      [adminId, action, targetId, details]
    );
  } catch (error) {
    console.error('Error logging audit action:', error);
    // Don't throw error as it shouldn't affect the main operation
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Validate user ID
  if (!isValidUserId(id)) {
    return Response.json(
      { error: 'Invalid user ID' },
      { status: 400 }
    );
  }

  const userId = parseInt(id, 10);

  try {
    // Check if user exists
    const [existingUserRows] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [userId]
    );

    if (!Array.isArray(existingUserRows) || existingUserRows.length === 0) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const existingUser = existingUserRows[0] as { id: number; name: string; email: string; role: string };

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

    // Perform the deletion within a transaction
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Delete related data first (to respect foreign key constraints)
      await connection.execute(
        'DELETE FROM orders WHERE user_id = ?',
        [userId]
      );
      
      await connection.execute(
        'DELETE FROM sessions WHERE user_id = ?',
        [userId]
      );
      
      await connection.execute(
        'DELETE FROM user_tokens WHERE user_id = ?',
        [userId]
      );
      
      // Finally, delete the user
      await connection.execute(
        'DELETE FROM users WHERE id = ?',
        [userId]
      );

      await connection.commit();

      // Log the action
      await logAuditAction(
        currentUser.id,
        'delete_user',
        userId,
        `Deleted user ${existingUser.name} (${existingUser.email}) with ID ${userId}`
      );

      return new Response(null, { status: 204 });
    } catch (transactionError) {
      await connection.rollback();
      console.error('Transaction failed:', transactionError);
      return Response.json(
        { error: 'Failed to delete user' },
        { status: 500 }
      );
    } finally {
      connection.release();
    }
  } catch (error) {
    console.error('Error deleting user:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  // Validate user ID
  if (!isValidUserId(id)) {
    return Response.json(
      { error: 'Invalid user ID' },
      { status: 400 }
    );
  }

  const userId = parseInt(id, 10);

  try {
    // Get request body
    const { status } = await request.json();

    // Validate status
    if (!status || !isValidStatus(status)) {
      return Response.json(
        { error: 'Invalid status. Must be one of: active, inactive, banned' },
        { status: 400 }
      );
    }

    // Check if user exists
    const [existingUserRows] = await pool.execute(
      'SELECT id, name, email, role FROM users WHERE id = ?',
      [userId]
    );

    if (!Array.isArray(existingUserRows) || existingUserRows.length === 0) {
      return Response.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const existingUser = existingUserRows[0] as { id: number; name: string; email: string; role: string };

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

    // Update user status
    await pool.execute(
      'UPDATE users SET status = ?, updated_at = NOW() WHERE id = ?',
      [status, userId]
    );

    // Determine the action for audit logging
    const action = status === 'banned' ? 'ban_user' : 'update_user_status';

    // Log the action
    await logAuditAction(
      currentUser.id,
      action,
      userId,
      `Changed user ${existingUser.name} (${existingUser.email}) status to ${status}`
    );

    return Response.json({ message: 'User status updated successfully' });
  } catch (error) {
    console.error('Error updating user status:', error);
    return Response.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}