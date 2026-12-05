
import { useEffect, useState } from 'react'
import './style.css'

const API = 'http://localhost:5000/api/books'

const categories = [
  'General',
  'Biography',
  'Fiction',
  'Science',
  'Technology',
  'History',
  'Education',
  'Children'
]

export default function App() {
  const [books, setBooks] = useState([])
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [category, setCategory] = useState('General')
  const [year, setYear] = useState('')
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load() {
    try {
      setError('')

      const response = await fetch(API)

      if (!response.ok) {
        throw new Error('Could not load books')
      }

      setBooks(await response.json())
    } catch {
      setError('Cannot connect to backend. Please start the backend server and database.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function saveBook(e) {
    e.preventDefault()

    try {
      setError('')

      const bookData = {
        title,
        author,
        category,
        year: year ? Number(year) : undefined
      }

      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(bookData)
        }
      )

      const book = await response.json()

      if (!response.ok) {
        throw new Error(book.message || 'Could not save book')
      }

      if (editingId) {
        setBooks(previous =>
          previous.map(item =>
            item._id === editingId ? book : item
          )
        )
      } else {
        setBooks(previous => [book, ...previous])
      }

      resetForm()

    } catch (err) {
      setError(err.message)
    }
  }

  function resetForm() {
    setTitle('')
    setAuthor('')
    setCategory('General')
    setYear('')
    setEditingId(null)
  }

  function editBook(book) {
    setEditingId(book._id)
    setTitle(book.title)
    setAuthor(book.author)
    setCategory(book.category || 'General')
    setYear(book.year || '')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function toggle(book) {
    try {
      const response = await fetch(`${API}/${book._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          available: !book.available
        })
      })

      if (!response.ok) {
        throw new Error('Could not update book')
      }

      const updated = await response.json()

      setBooks(previous =>
        previous.map(item =>
          item._id === updated._id ? updated : item
        )
      )

    } catch {
      setError('Could not update book')
    }
  }

  async function remove(id) {
    if (!window.confirm('Are you sure you want to delete this book?')) {
      return
    }

    try {
      const response = await fetch(`${API}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Could not delete book')
      }

      setBooks(previous =>
        previous.filter(book => book._id !== id)
      )

      if (editingId === id) {
        resetForm()
      }

    } catch {
      setError('Could not delete book')
    }
  }

  const filteredBooks = books.filter(book => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      book.title.toLowerCase().includes(searchText) ||
      book.author.toLowerCase().includes(searchText)

    const matchesCategory =
      filterCategory === 'All' ||
      book.category === filterCategory

    return matchesSearch && matchesCategory
  })

  const totalBooks = books.length

  const availableBooks = books.filter(
    book => book.available
  ).length

  const borrowedBooks = books.filter(
    book => !book.available
  ).length

  return (
    <main className="shell">

      <header>
        <p className="eyebrow">LIBRARY MANAGEMENT DASHBOARD</p>
        <h1>Book Library Management System</h1>
        <p>Organise, search and manage your book records easily.</p>
      </header>

      {/* Dashboard Statistics */}
      <section className="stats">

        <div className="stat-card">
          <p>Total Books</p>
          <h2>{totalBooks}</h2>
        </div>

        <div className="stat-card">
          <p>Available Books</p>
          <h2>{availableBooks}</h2>
        </div>

        <div className="stat-card">
          <p>Borrowed Books</p>
          <h2>{borrowedBooks}</h2>
        </div>

      </section>

      {/* Add and Edit Book Form */}
      <section className="panel">

        <h2>{editingId ? 'Edit Book' : 'Add a Book'}</h2>

        <form onSubmit={saveBook} className="form">

          <input
            type="text"
            placeholder="Book Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />

          <input
            type="text"
            placeholder="Author Name"
            value={author}
            onChange={e => setAuthor(e.target.value)}
            required
          />

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            {categories.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Publication Year"
            value={year}
            onChange={e => setYear(e.target.value)}
          />

          <button type="submit">
            {editingId ? 'Update Book' : 'Add Book'}
          </button>

          {editingId && (
            <button
              type="button"
              className="cancel"
              onClick={resetForm}
            >
              Cancel
            </button>
          )}

        </form>
      </section>

      {/* Book Collection */}
      <section className="panel">

        <div className="heading">
          <h2>Book Collection ({filteredBooks.length})</h2>

          <button onClick={load}>
            Refresh
          </button>
        </div>

        {/* Search and Category Filter */}
        <div className="filters">

          <input
            type="text"
            placeholder="Search by book title or author..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        {error && <p className="error">{error}</p>}

        {loading ? (
          <p>Loading books...</p>
        ) : filteredBooks.length === 0 ? (
          <p>No matching books found.</p>
        ) : (

          <div className="table-wrap">

            <table>

              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Year</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredBooks.map(book => (
                  <tr key={book._id}>

                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.category}</td>
                    <td>{book.year || '—'}</td>

                    <td>
                      <span className={
                        book.available
                          ? 'status available'
                          : 'status borrowed'
                      }>
                        {book.available ? 'Available' : 'Borrowed'}
                      </span>
                    </td>

                    <td className="actions">

                      <button
                        onClick={() => editBook(book)}
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => toggle(book)}
                      >
                        {book.available
                          ? 'Mark Borrowed'
                          : 'Mark Available'}
                      </button>

                      <button
                        className="danger"
                        onClick={() => remove(book._id)}
                      >
                        Delete
                      </button>

                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>
        )}

      </section>

      <footer>
        <p>Book Library Management System | College Project</p>
      </footer>

    </main>
  )
}
