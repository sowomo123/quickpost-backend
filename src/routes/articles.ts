import { Router, Request, Response } from 'express';
import { optionalAuth } from '../middleware/auth';

const router = Router();

// Get articles from Dev.to
router.get('/', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { page = 1, per_page = 24, tag, username } = req.query;
    
    // Build Dev.to API URL
    let apiUrl = `https://dev.to/api/articles?per_page=${per_page}&page=${page}`;
    
    if (tag) {
      apiUrl += `&tag=${tag}`;
    }
    
    if (username) {
      apiUrl += `&username=${username}`;
    }

    const response = await fetch(apiUrl, {
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.DEVTO_API_KEY && {
          'api-key': process.env.DEVTO_API_KEY,
        }),
      },
    });

    if (!response.ok) {
      throw new Error(`Dev.to API error: ${response.status} ${response.statusText}`);
    }

    const articles = await response.json();
    
    res.json({
      articles,
      pagination: {
        page: Number(page),
        per_page: Number(per_page),
        total: articles.length,
      },
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// Get single article by ID from Dev.to
router.get('/:id', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const response = await fetch(`https://dev.to/api/articles/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(process.env.DEVTO_API_KEY && {
          'api-key': process.env.DEVTO_API_KEY,
        }),
      },
    });

    if (!response.ok) {
      if (response.status === 404) {
        return res.status(404).json({ error: 'Article not found' });
      }
      throw new Error(`Dev.to API error: ${response.status} ${response.statusText}`);
    }

    const article = await response.json();
    res.json(article);
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({ error: 'Failed to fetch article' });
  }
});

// Search articles
router.get('/search/:query', optionalAuth, async (req: Request, res: Response) => {
  try {
    const { query } = req.params;
    const { page = 1, per_page = 24 } = req.query;
    
    if (!query || query.trim().length === 0) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const response = await fetch(
      `https://dev.to/api/articles?per_page=${per_page}&page=${page}&tag=${encodeURIComponent(query)}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.DEVTO_API_KEY && {
            'api-key': process.env.DEVTO_API_KEY,
          }),
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Dev.to API error: ${response.status} ${response.statusText}`);
    }

    const articles = await response.json();
    
    res.json({
      articles,
      query,
      pagination: {
        page: Number(page),
        per_page: Number(per_page),
        total: articles.length,
      },
    });
  } catch (error) {
    console.error('Error searching articles:', error);
    res.status(500).json({ error: 'Failed to search articles' });
  }
});

export default router;
