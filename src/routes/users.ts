import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get user profile
router.get('/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const profile = await prisma.profiles.findUnique({
      where: {
        id: userId,
      },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            created_at: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { username, full_name, avatar_url, website } = req.body;

    // Check if username is already taken (if provided)
    if (username) {
      const existingProfile = await prisma.profiles.findFirst({
        where: {
          username,
          NOT: {
            id: userId,
          },
        },
      });

      if (existingProfile) {
        return res.status(409).json({ error: 'Username already taken' });
      }
    }

    const updatedProfile = await prisma.profiles.upsert({
      where: {
        id: userId,
      },
      update: {
        username,
        full_name,
        avatar_url,
        website,
        updated_at: new Date(),
      },
      create: {
        id: userId,
        username,
        full_name,
        avatar_url,
        website,
      },
      include: {
        users: {
          select: {
            id: true,
            email: true,
            created_at: true,
          },
        },
      },
    });

    res.json(updatedProfile);
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const bookmarkCount = await prisma.bookmarks.count({
      where: {
        user_id: userId,
      },
    });

    const stats = {
      bookmarks: bookmarkCount,
      // Add more statistics as needed
    };

    res.json(stats);
  } catch (error) {
    console.error('Error fetching user stats:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

export default router;
