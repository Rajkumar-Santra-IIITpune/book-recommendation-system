import express from 'express';
import axios from 'axios';
import path from 'path';
import { fileURLToPath } from 'url';

// Get directory name properly in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Set view engine to ejs
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files from public folder
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.render('index');
});

// Proxy route for book suggestions
app.get('/api/search-books', async (req, res) => {
  try {
    const query = req.query.q || '';
    const response = await axios.get(`http://localhost:5000/search-books?q=${encodeURIComponent(query)}`);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching book suggestions:', error);
    res.status(500).json({ error: 'Failed to fetch book suggestions' });
  }
});

// Proxy route for popular books
app.get('/api/popular-books', async (req, res) => {
  try {
    const response = await axios.get('http://localhost:5000/popular-books');
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching popular books:', error);
    res.status(500).json({ error: 'Failed to fetch popular books' });
  }
});

// Proxy route for book recommendations
app.post('/api/recommend', async (req, res) => {
  try {
    const response = await axios.post('http://localhost:5000/recommend', req.body);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({ error: 'Failed to fetch recommendations' });
  }
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});