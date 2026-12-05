
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Book database schema
const schema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  category: {
    type: String,
    default: 'General'
  },
  year: Number,
  available: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

const Book = mongoose.model('Book', schema);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Get books with search and category filtering
app.get('/api/books', async (req, res) => {
  try {
    const { search, category } = req.query;

    const filter = {};

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      filter.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { author: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    if (category && category !== 'All') {
      filter.category = category;
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });

    res.json(books);

  } catch (error) {
    res.status(500).json({
      message: 'Could not load books'
    });
  }
});

// Add a book
app.post('/api/books', async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);

  } catch (error) {
    res.status(400).json({
      message: 'Please provide a title and author'
    });
  }
});

// Update a book
app.put('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    );

    if (!book) {
      return res.status(404).json({
        message: 'Book not found'
      });
    }

    res.json(book);

  } catch (error) {
    res.status(400).json({
      message: 'Invalid book details or ID'
    });
  }
});

// Delete a book
app.delete('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);

    if (!book) {
      return res.status(404).json({
        message: 'Book not found'
      });
    }

    res.json({
      message: 'Book deleted'
    });

  } catch (error) {
    res.status(400).json({
      message: 'Invalid book ID'
    });
  }
});

// Connect MongoDB and start server
const port = process.env.PORT || 5000;

mongoose.connect(
  process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/book_library'
)
.then(() => {
  console.log('MongoDB connected successfully');

  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`);
  });
})
.catch(error => {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
});
