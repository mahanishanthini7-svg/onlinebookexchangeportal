
import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation
} from "react-router-dom";
import API from "./api";
import "./App.css";

function BookLoop() {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [requests, setRequests] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newCategory, setNewCategory] = useState("Fiction");
  const [message, setMessage] = useState("");

  // Sample books
  const [books, setBooks] = useState([
    {
      id: 1,
      title: "Atomic Habits",
      author: "James Clear",
      category: "Self Help",
      image: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
      description: "A practical guide to building good habits, breaking bad ones and improving your daily life.",
      condition: "Good",
      owner: "Rahul"
    },
    {
      id: 2,
      title: "The Alchemist",
      author: "Paulo Coelho",
      category: "Fiction",
      image: "https://covers.openlibrary.org/b/isbn/9780062315007-L.jpg",
      description: "An inspiring story about following your dreams and discovering your destiny.",
      condition: "Excellent",
      owner: "Priya"
    },
    {
      id: 3,
      title: "Rich Dad Poor Dad",
      author: "Robert Kiyosaki",
      category: "Finance",
      image: "https://covers.openlibrary.org/b/isbn/9781612680194-L.jpg",
      description: "Learn about financial education, money management and building wealth.",
      condition: "Good",
      owner: "Arun"
    },
    {
      id: 4,
      title: "Wings of Fire",
      author: "A.P.J. Abdul Kalam",
      category: "Biography",
      image: "https://covers.openlibrary.org/b/isbn/9788173711466-L.jpg",
      description: "The inspiring autobiography of Dr. A.P.J. Abdul Kalam.",
      condition: "Good",
      owner: "Sneha"
    },
    {
      id: 5,
      title: "The Psychology of Money",
      author: "Morgan Housel",
      category: "Finance",
      image: "https://covers.openlibrary.org/b/isbn/9780857197689-L.jpg",
      description: "Understand how people think about money and make financial decisions.",
      condition: "Excellent",
      owner: "Karthik"
    },
    {
      id: 6,
      title: "Ikigai",
      author: "Hector Garcia",
      category: "Self Help",
      image: "https://covers.openlibrary.org/b/isbn/9780143130727-L.jpg",
      description: "Discover the Japanese concept of finding purpose and meaning in life.",
      condition: "Good",
      owner: "Divya"
    }
  ]);

  // Fetch books from MongoDB
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const response = await API.get("/books");

        if (response.data.length > 0) {
          const updatedBooks = response.data.map((book) => ({
            ...book,
            id: book._id
          }));

          setBooks(updatedBooks);
        }
      } catch (error) {
        console.log("Backend connection error:", error.message);
      }
    };

    fetchBooks();
  }, []);

  // Page names
  const pagePaths = {
    "/": "Dashboard",
    "/books": "Browse Books",
    "/exchange": "Exchange Books",
    "/share": "Share Books",
    "/my-books": "My Books",
    "/wishlist": "Wishlist",
    "/profile": "Profile"
  };

  const activePage =
    pagePaths[location.pathname] || "Browse Books";

  // Selected book
  const bookMatch = location.pathname.match(/^\/books\/([^/]+)$/);

  const selectedBook = bookMatch
    ? books.find((book) => String(book.id) === bookMatch[1])
    : null;

  const menuItems = [
    "Dashboard",
    "Browse Books",
    "Exchange Books",
    "Share Books",
    "My Books",
    "Wishlist",
    "Profile"
  ];

  // Search books
  const filteredBooks = books.filter(
    (book) =>
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase())
  );

  // Navigate pages
  function openPage(page) {
    const paths = {
      Dashboard: "/",
      "Browse Books": "/books",
      "Exchange Books": "/exchange",
      "Share Books": "/share",
      "My Books": "/my-books",
      Wishlist: "/wishlist",
      Profile: "/profile"
    };

    setSearch("");
    setMessage("");
    navigate(paths[page]);
  }

  // Wishlist
  function addToWishlist(book) {
    setWishlist((old) =>
      old.some((item) => item.id === book.id)
        ? old.filter((item) => item.id !== book.id)
        : [...old, book]
    );
  }

  // Exchange request
  async function requestExchange(book) {
    if (requests.some((item) => item.id === book.id)) {
      setMessage("You have already requested this book.");
      return;
    }

    try {
      // Send request to backend for MongoDB books
      if (typeof book.id === "string" && /^[a-f\d]{24}$/i.test(book.id)) {
        await API.post("/exchanges", {
          book: book.id,
          requester: "Reader",
          owner: book.owner,
          message: "I would like to exchange this book."
        });
      }

      setRequests((old) => [...old, book]);
      setMessage("Your exchange request has been added!");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to send exchange request. Please try again."
      );
    }
  }

  // Add a new book to MongoDB
  async function addBook(e) {
    e.preventDefault();

    if (!newTitle.trim() || !newAuthor.trim()) {
      setMessage("Please enter the book title and author.");
      return;
    }

    const bookData = {
      title: newTitle,
      author: newAuthor,
      category: newCategory,
      image: newImage.trim() || "https://placehold.co/300x420?text=Book+Cover",
      description: "A book shared by a BookLoop member.",
      condition: "Good",
      owner: "You"
    };

    try {
      const response = await API.post("/books", bookData);

      const savedBook = {
        ...response.data.book,
        id: response.data.book._id
      };

      setBooks((old) => [...old, savedBook]);
      setMyBooks((old) => [...old, savedBook]);

      setNewTitle("");
      setNewAuthor("");
      setNewImage("");
      setNewCategory("Fiction");

      setMessage("Your book has been saved successfully!");
      navigate("/my-books");
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
        "Unable to save book. Check whether the backend is running."
      );
    }
  }

  // Book cards
  function renderBookCards(list) {
    if (list.length === 0) {
      return <p>No books available here yet.</p>;
    }

    return (
      <div className="book-container">
        {list.map((book) => (
          <div className="book-card" key={book.id}>
            <img
              src={book.image}
              alt={book.title}
              className="book-image"
              onError={(e) => {
                e.currentTarget.src =
                  "https://placehold.co/300x420?text=Book";
              }}
            />

            <h3>{book.title}</h3>
            <p>Author: {book.author}</p>
            <p className="category">{book.category}</p>
            <p className="available">● Available</p>

            <button
              className="exchange-btn"
              onClick={() => navigate(`/books/${book.id}`)}
            >
              View Details
            </button>

            <button
              className="wishlist-btn"
              onClick={() => addToWishlist(book)}
            >
              {wishlist.some((item) => item.id === book.id)
                ? "♥ Saved"
                : "♡ Wishlist"}
            </button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="app">

      {/* NAVBAR */}
      <header className="navbar">
        <h1
          className="logo"
          onClick={() => openPage("Dashboard")}
        >
          Book<span>Loop</span>
        </h1>

        <div className="search-area">
          <input
            type="text"
            placeholder="Search books or authors..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              navigate("/books");
            }}
            className="search"
          />

          {search.trim() && (
            <div className="search-results">
              {filteredBooks.length ? (
                filteredBooks.map((book) => (
                  <div
                    key={book.id}
                    className="search-result"
                    onClick={() => {
                      setSearch("");
                      navigate(`/books/${book.id}`);
                    }}
                  >
                    <img src={book.image} alt="" />

                    <div>
                      <strong>{book.title}</strong>
                      <p>{book.author}</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="no-result">No books found.</p>
              )}
            </div>
          )}
        </div>

        <div className="user">
          👤 Welcome, Reader!
        </div>
      </header>

      <div className="layout">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <h3>MAIN MENU</h3>

          {menuItems.map((item) => (
            <button
              key={item}
              className={
                activePage === item
                  ? "menu-item active"
                  : "menu-item"
              }
              onClick={() => openPage(item)}
            >
              {item}
            </button>
          ))}
        </aside>

        {/* MAIN CONTENT */}
        <main className="main-content">

          {/* BOOK DETAILS */}
          {selectedBook ? (
            <div>
              <button
                className="back-btn"
                onClick={() => navigate("/books")}
              >
                ← Back to Books
              </button>

              <div className="details-container">
                <img
                  src={selectedBook.image}
                  alt={selectedBook.title}
                  className="details-image"
                  onError={(e) => {
                    e.currentTarget.src =
                      "https://placehold.co/300x420?text=Book";
                  }}
                />

                <div className="details-info">
                  <p className="category">
                    {selectedBook.category}
                  </p>

                  <h1>{selectedBook.title}</h1>
                  <h3>By {selectedBook.author}</h3>

                  <p className="description">
                    {selectedBook.description}
                  </p>

                  <p>
                    <strong>Condition:</strong>{" "}
                    {selectedBook.condition}
                  </p>

                  <p>
                    <strong>Book Owner:</strong>{" "}
                    {selectedBook.owner}
                  </p>

                  <p className="available">
                    ● Available for Exchange
                  </p>

                  <button
                    className="exchange-btn"
                    onClick={() => requestExchange(selectedBook)}
                  >
                    Request Book Exchange
                  </button>

                  <button
                    className="wishlist-btn"
                    onClick={() => addToWishlist(selectedBook)}
                  >
                    {wishlist.some(
                      (item) => item.id === selectedBook.id
                    )
                      ? "♥ Remove from Wishlist"
                      : "♡ Add to Wishlist"}
                  </button>
                </div>
              </div>

              {message && (
                <p className="message">{message}</p>
              )}
            </div>

          ) : location.pathname.startsWith("/books/") ? (
            <div>
              <h2>Book not found!</h2>
              <button
                className="back-btn"
                onClick={() => navigate("/books")}
              >
                Back to Books
              </button>
            </div>

          ) : (

            <Routes>

              {/* DASHBOARD */}
              <Route
                path="/"
                element={
                  <>
                    <section className="banner">
                      <h1>Welcome to BookLoop! 📚</h1>
                      <p>
                        Discover Books. Share Knowledge. Exchange Stories.
                      </p>
                    </section>

                    <h2>Dashboard Overview</h2>

                    <div className="stats">
                      <div className="stat-card">
                        <h2>{books.length}</h2>
                        <p>Available Books</p>
                      </div>

                      <div className="stat-card">
                        <h2>{requests.length}</h2>
                        <p>Exchange Requests</p>
                      </div>

                      <div className="stat-card">
                        <h2>{myBooks.length}</h2>
                        <p>My Shared Books</p>
                      </div>
                    </div>

                    <div className="section-heading">
                      <h2>Featured Books</h2>
                      <span>{books.length} Books Found</span>
                    </div>

                    {renderBookCards(books)}
                  </>
                }
              />

              {/* BROWSE BOOKS */}
              <Route
                path="/books"
                element={
                  <>
                    <div className="banner">
                      <h1>Explore Books 📚</h1>
                      <p>Find your next favourite book.</p>
                    </div>

                    <div className="section-heading">
                      <h2>Available Books</h2>
                      <span>
                        {filteredBooks.length} Books Found
                      </span>
                    </div>

                    {renderBookCards(filteredBooks)}
                  </>
                }
              />

              {/* SHARE BOOKS */}
              <Route
                path="/share"
                element={
                  <>
                    <div className="banner">
                      <h1>Share Your Books 📖</h1>
                      <p>Give your books a new reader.</p>
                    </div>

                    <form
                      className="share-form"
                      onSubmit={addBook}
                    >
                      <label>Book Title</label>

                      <input
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Enter book title"
                      />

                      <label>Author</label>

                      <input
                        value={newAuthor}
                        onChange={(e) => setNewAuthor(e.target.value)}
                        placeholder="Enter author name"
                      />

                      <label>Category</label>

                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                      >
                        <option>Fiction</option>
                        <option>Self Help</option>
                        <option>Finance</option>
                        <option>Biography</option>
                        <option>Education</option>
                      </select>

                      <label>Book Cover Image URL (optional)</label>

                      <input
                        value={newImage}
                        onChange={(e) => setNewImage(e.target.value)}
                        placeholder="Paste image URL"
                      />

                      <button
                        className="exchange-btn"
                        type="submit"
                      >
                        Share Book
                      </button>
                    </form>

                    {message && (
                      <p className="message">{message}</p>
                    )}
                  </>
                }
              />

              {/* MY BOOKS */}
              <Route
                path="/my-books"
                element={
                  <>
                    <div className="banner">
                      <h1>My Books 📚</h1>
                      <p>
                        Books you have shared with the community.
                      </p>
                    </div>

                    {renderBookCards(myBooks)}
                  </>
                }
              />

              {/* WISHLIST */}
              <Route
                path="/wishlist"
                element={
                  <>
                    <div className="banner">
                      <h1>My Wishlist ♥</h1>
                      <p>Your favourite books in one place.</p>
                    </div>

                    {renderBookCards(wishlist)}
                  </>
                }
              />

              {/* EXCHANGE BOOKS */}
              <Route
                path="/exchange"
                element={
                  <>
                    <div className="banner">
                      <h1>Exchange Requests 🔄</h1>
                      <p>
                        Books you have requested to exchange.
                      </p>
                    </div>

                    {renderBookCards(requests)}
                  </>
                }
              />

              {/* PROFILE */}
              <Route
                path="/profile"
                element={
                  <>
                    <div className="banner">
                      <h1>My Profile 👤</h1>
                      <p>
                        Welcome to your BookLoop account.
                      </p>
                    </div>

                    <div className="stat-card profile-card">
                      <h2>Reader Profile</h2>

                      <p>
                        <strong>Name:</strong> Reader
                      </p>

                      <p>
                        <strong>Account:</strong> BookLoop Member
                      </p>

                      <p>
                        <strong>Books Shared:</strong>{" "}
                        {myBooks.length}
                      </p>

                      <p>
                        <strong>Wishlist:</strong>{" "}
                        {wishlist.length}
                      </p>

                      <p>
                        <strong>Exchange Requests:</strong>{" "}
                        {requests.length}
                      </p>
                    </div>
                  </>
                }
              />

              {/* UNKNOWN PAGE */}
              <Route
                path="*"
                element={
                  <div>
                    <h2>Page not found!</h2>
                    <button
                      className="back-btn"
                      onClick={() => navigate("/")}
                    >
                      Go to Dashboard
                    </button>
                  </div>
                }
              />

            </Routes>
          )}

        </main>
      </div>
    </div>
  );
}

// Main App
function App() {
  return (
    <Routes>
      <Route path="/*" element={<BookLoop />} />
    </Routes>
  );
}

export default App;
