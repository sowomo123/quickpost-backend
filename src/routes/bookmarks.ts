import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticateToken, AuthenticatedRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get user bookmarks
router.get('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    const bookmarks = await prisma.bookmarks.findMany({
      where: {
        user_id: userId,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    res.json(bookmarks);
  } catch (error) {
    console.error('Error fetching bookmarks:', error);
    res.status(500).json({ error: 'Failed to fetch bookmarks' });
  }
});

// Add bookmark
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { article_id, title, url, description, image_url } = req.body;

    if (!article_id || !title || !url) {
      return res.status(400).json({ 
        error: 'Article ID, title, and URL are required' 
      });
    }

    // Check if bookmark already exists
    const existingBookmark = await prisma.bookmarks.findFirst({
      where: {
        user_id: userId,
        article_id: article_id,
      },
    });

    if (existingBookmark) {
      return res.status(409).json({ 
        error: 'Article already bookmarked' 
      });
    }

    const bookmark = await prisma.bookmarks.create({
      data: {
        user_id: userId,
        article_id,
        title,
        url,
        description,
        image_url,
      },
    });

    res.status(201).json(bookmark);
  } catch (error) {
    console.error('Error creating bookmark:', error);
    res.status(500).json({ error: 'Failed to create bookmark' });
  }
});

// Remove bookmark
router.delete('/:id', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    // Verify bookmark belongs to user
    const bookmark = await prisma.bookmarks.findFirst({
      where: {
        id,
        user_id: userId,
      },
    });

    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    await prisma.bookmarks.delete({
      where: {
        id,
      },
    });

    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    console.error('Error removing bookmark:', error);
    res.status(500).json({ error: 'Failed to remove bookmark' });
  }
});

// Remove bookmark by article ID
router.delete('/article/:articleId', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { articleId } = req.params;

    const bookmark = await prisma.bookmarks.findFirst({
      where: {
        article_id: articleId,
        user_id: userId,
      },
    });

    if (!bookmark) {
      return res.status(404).json({ error: 'Bookmark not found' });
    }

    await prisma.bookmarks.delete({
      where: {
        id: bookmark.id,
      },
    });

    res.json({ message: 'Bookmark removed successfully' });
  } catch (error) {
    console.error('Error removing bookmark:', error);
    res.status(500).json({ error: 'Failed to remove bookmark' });
  }
});

// Check if article is bookmarked
router.get('/check/:articleId', authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user!.id;
    const { articleId } = req.params;

    const bookmark = await prisma.bookmarks.findFirst({
      where: {
        article_id: articleId,
        user_id: userId,
      },
    });

    res.json({ isBookmarked: !!bookmark });
  } catch (error) {
    console.error('Error checking bookmark:', error);
    res.status(500).json({ error: 'Failed to check bookmark status' });
  }
});

export default router;
