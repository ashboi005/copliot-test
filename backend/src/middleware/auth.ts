import { Request, Response, NextFunction } from 'express';
import { verifySupabaseToken } from '../config/supabase';
import { db } from '../config/database';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    supabaseId: string;
  };
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Unauthorized. No token provided.',
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // Verify token with Supabase
    const supabaseUser = await verifySupabaseToken(token);

    if (!supabaseUser) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }

    // Get user from database
    const [dbUser] = await db
      .select()
      .from(users)
      .where(eq(users.supabaseId, supabaseUser.id))
      .limit(1);

    if (!dbUser) {
      return res.status(401).json({
        success: false,
        error: 'User not found in database',
      });
    }

    // Attach user to request
    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      supabaseId: dbUser.supabaseId,
    };

    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed',
    });
  }
}

// Optional: Middleware to check business email domains
export function requireBusinessEmail(
  req: AuthRequest,
  res: Response,
  next: NextFunction
) {
  const email = req.user?.email;

  if (!email) {
    return res.status(401).json({
      success: false,
      error: 'No user email found',
    });
  }

  const domain = email.split('@')[1];
  const personalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'];

  if (personalDomains.includes(domain)) {
    return res.status(403).json({
      success: false,
      error: 'Business email required. Personal email domains are not allowed.',
    });
  }

  next();
}
