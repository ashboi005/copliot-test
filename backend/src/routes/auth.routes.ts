import { Router } from 'express';
import { verifySupabaseToken } from '../config/supabase';
import { db } from '../config/database';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';
import { authenticate, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/error';

const router = Router();

// Verify token and create/get user
router.post(
  '/verify',
  asyncHandler(async (req, res) => {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        success: false,
        error: 'Token is required',
      });
    }

    // Verify with Supabase
    const supabaseUser = await verifySupabaseToken(token);

    if (!supabaseUser) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token',
      });
    }

    // Get or create user in database
    let [user] = await db
      .select()
      .from(users)
      .where(eq(users.supabaseId, supabaseUser.id))
      .limit(1);

    if (!user) {
      // Create new user
      const provider = supabaseUser.app_metadata?.provider || 'google';
      const email = supabaseUser.email!;
      const name = supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name;
      const avatarUrl = supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture;

      [user] = await db
        .insert(users)
        .values({
          email,
          provider: provider as 'google' | 'microsoft',
          supabaseId: supabaseUser.id,
          name,
          avatarUrl,
        })
        .returning();
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        provider: user.provider,
        supabaseId: user.supabaseId,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  })
);

// Get current user
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req: AuthRequest, res) => {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, req.user!.id))
      .limit(1);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        provider: user.provider,
        name: user.name,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
      },
    });
  })
);

// Logout
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

export default router;
