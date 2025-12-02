import mysql, { PoolOptions, RowDataPacket, ResultSetHeader, Pool } from 'mysql2/promise';

/**
 * DATABASE CONFIGURATION
 * ---------------------
 * Validates environment variables and sets up the connection config.
 */
const dbConfig: PoolOptions = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  // SSL typically required for cloud databases (AWS, Azure, PlanetScale, Aiven)
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  // Optimization settings
  connectTimeout: 10000, // 10s timeout
  dateStrings: true,     // Returns dates as strings to avoid JS Date object confusion
};

/**
 * SINGLETON PATTERN (CRITICAL FOR NEXT.JS)
 * ----------------------------------------
 * Prevents "Too Many Connections" errors during development hot-reloading.
 */
declare global {
  var mysqlPool: Pool | undefined;
}

let pool: Pool;

// Check if we are in production or if a pool already exists
if (process.env.NODE_ENV === 'production') {
  pool = mysql.createPool(dbConfig);
} else {
  if (!global.mysqlPool) {
    global.mysqlPool = mysql.createPool(dbConfig);
  }
  pool = global.mysqlPool;
}

export default pool;

/**
 * QUERY HELPER
 * ------------
 * Usage: const rows = await query<User[]>('SELECT * FROM users WHERE id = ?', [1]);
 */
export async function query<T extends RowDataPacket[] | ResultSetHeader>(
  sql: string,
  params: unknown[] = []
): Promise<T> {
  try {
    const [results] = await pool.execute<T>(sql, params);
    return results;
  } catch (error) {
    console.error('❌ Database Error:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      sql: sql.substring(0, 100), // Log only start of query for privacy
    });
    throw new Error('Database operation failed');
  }
}

/**
 * TRANSACTION HELPER
 * ------------------
 * Handles ACID transactions automatically.
 * Usage:
 * await transaction(async (conn) => {
 * await conn.execute('INSERT INTO ...');
 * await conn.execute('UPDATE ...');
 * });
 */
export async function transaction<T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}