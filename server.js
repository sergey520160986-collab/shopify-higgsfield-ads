import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ============================================
// HEALTH CHECK ENDPOINT
// ============================================
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ============================================
// SHOPIFY ROUTES
// ============================================
app.get('/api/shopify/products', async (req, res) => {
  try {
    console.log('Fetching Shopify products...');
    
    // Проверка API ключей
    if (!process.env.SHOPIFY_API_KEY || !process.env.SHOPIFY_API_PASSWORD) {
      return res.status(400).json({
        error: 'Shopify API credentials not configured',
        hint: 'Add SHOPIFY_API_KEY and SHOPIFY_API_PASSWORD to .env file'
      });
    }

    // TODO: Импортировать и использовать Shopify клиент
    res.json({
      status: 'success',
      message: 'Shopify products endpoint ready',
      products: []
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/shopify/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log(`Fetching Shopify product ${id}...`);
    
    // TODO: Получить информацию о конкретном товаре
    res.json({
      status: 'success',
      product: { id }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// HIGGSFIELD ROUTES
// ============================================
app.get('/api/higgsfield/campaigns', async (req, res) => {
  try {
    console.log('Fetching Higgsfield campaigns...');
    
    if (!process.env.HIGGSFIELD_API_KEY) {
      return res.status(400).json({
        error: 'Higgsfield API key not configured',
        hint: 'Add HIGGSFIELD_API_KEY to .env file'
      });
    }

    // TODO: Получить список кампаний
    res.json({
      status: 'success',
      campaigns: []
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/higgsfield/content', async (req, res) => {
  try {
    const { campaignId, content } = req.body;
    console.log(`Creating content for campaign ${campaignId}...`);
    
    if (!campaignId || !content) {
      return res.status(400).json({
        error: 'Missing campaignId or content'
      });
    }

    // TODO: Загрузить контент в Higgsfield
    res.json({
      status: 'success',
      message: 'Content created successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// CONTENT GENERATION ROUTES
// ============================================
app.post('/api/generate-ad-content', async (req, res) => {
  try {
    const { productId, productName, productDescription } = req.body;
    console.log(`Generating ad content for product ${productId}...`);
    
    if (!productName) {
      return res.status(400).json({
        error: 'Missing productName'
      });
    }

    // TODO: Использовать Claude для генерации контента
    res.json({
      status: 'success',
      content: {
        headline: 'Generated headline',
        description: 'Generated description',
        keywords: ['keyword1', 'keyword2']
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================
// ERROR HANDLING
// ============================================
app.use((req, res) => {
  res.status(404).json({
    error: 'Not found',
    path: req.path
  });
});

app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log(`
  ╔════════════════════════════════════════╗
  ║  Shopify Higgsfield Ads Integration    ║
  ║  Server running on http://localhost:${PORT}  ║
  ╚════════════════════════════════════════╝
  
  Available endpoints:
  - GET /health
  - GET /api/shopify/products
  - GET /api/shopify/products/:id
  - GET /api/higgsfield/campaigns
  - POST /api/higgsfield/content
  - POST /api/generate-ad-content
  
  Environment: ${process.env.NODE_ENV}
  `);
});

export default app;
