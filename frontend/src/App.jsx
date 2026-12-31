
import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  useNavigate,
  useLocation
} from "react-router-dom";
import API from "./api";
import Auth from "./Auth";
import "./App.css";

function getBookImageUrl(image) {
  if (!image) return "https://placehold.co/300x420?text=Book";

  if (image.startsWith("/uploads/")) {
    return `https://onlinebookexchangeportal.onrender.com${image}`;
  }

  if (image.startsWith("uploads/")) {
    return `https://onlinebookexchangeportal.onrender.com/${image}`;
  }

  if (image.startsWith("http://localhost:5000/uploads/")) {
    return image.replace(
      "http://localhost:5000",
      "https://onlinebookexchangeportal.onrender.com"
    );
  }

  return image;
}

const categories = [
  { name: "Fiction", icon: "📖" },
  { name: "Science", icon: "🔬" },
  { name: "Technology", icon: "💻" },
  { name: "Biography", icon: "👤" },
  { name: "Fantasy", icon: "🪄" },
  { name: "Self Help", icon: "🌱" },
  { name: "Finance", icon: "💰" },
  { name: "Classic", icon: "📜" }
];

function BookLoop() {
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [wishlist, setWishlist] = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [exchangeRequests, setExchangeRequests] = useState([]);
  const [books, setBooks] = useState([]);

  const [profile, setProfile] = useState(
    JSON.parse(localStorage.getItem("user") || "null")
  );

  const [profileMessage, setProfileMessage] = useState("");
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState("");

  const [requestMessage, setRequestMessage] = useState(
    "I would like to exchange this book."
  );

  const [offeredTitle, setOfferedTitle] = useState("");
  const [offeredAuthor, setOfferedAuthor] = useState("");
  const [offeredCondition, setOfferedCondition] = useState("Good");

  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [newCategory, setNewCategory] = useState("Fiction");

  const fetchBooks = async () => {
    try {
      const response = await API.get("/books");

      setBooks(
        response.data.map((book) => ({
          ...book,
          id: book._id
        }))
      );
    } catch (error) {
      console.log("Backend connection error:", error.message);
    }
  };

  const fetchMyBooks = async () => {
    if (!localStorage.getItem("token")) {
      setMyBooks([]);
      return;
    }

    try {
      const response = await API.get("/books/my-books");

      setMyBooks(
        response.data.map((book) => ({
          ...book,
          id: book._id
        }))
      );
    } catch (error) {
      console.log("My Books loading error:", error.message);
    }
  };

  const fetchExchangeRequests = async () => {
    if (!localStorage.getItem("token")) {
      setExchangeRequests([]);
      return;
    }

    try {
      const response = await API.get("/exchanges");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.requests || [];

      setExchangeRequests(data);
    } catch (error) {
      console.log("Exchange requests loading error:", error.message);
    }
  };

  useEffect(() => {
    fetchBooks();
    fetchMyBooks();
    fetchExchangeRequests();
  }, []);

  useEffect(() => {
    async function fetchProfile() {
      if (!localStorage.getItem("token")) return;

      try {
        const response = await API.get("/users/profile");
        const userData = response.data.user || response.data;

        setProfile(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      } catch (error) {
        console.log("Profile loading error:", error.message);
      }
    }

    fetchProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  useEffect(() => {
    return () => {
      if (profilePicturePreview) {
        URL.revokeObjectURL(profilePicturePreview);
      }
    };
  }, [profilePicturePreview]);

  const handleImageChange = (event) => {
    const file = event.target.files[0];

    if (file) {
      if (imagePreview) URL.revokeObjectURL(imagePreview);

      setNewImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleProfilePictureChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 3 * 1024 * 1024) {
      alert("Please select an image smaller than 3 MB.");
      event.target.value = "";
      return;
    }

    setProfilePictureFile(file);
    setProfilePicturePreview(URL.createObjectURL(file));
  };

  const uploadProfilePicture = async () => {
    if (!profilePictureFile) {
      alert("Please select a picture first.");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("profilePicture", profilePictureFile);

      const response = await API.put(
        "/users/profile/picture",
        formData
      );

      const updatedUser = response.data.user || response.data;

      setProfile(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfilePictureFile(null);
      setProfilePicturePreview("");

      alert("Profile picture uploaded successfully!");
    } catch (error) {
      console.log("PROFILE PICTURE UPLOAD ERROR:", error);
      console.log("SERVER RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
        error.message ||
        "Unable to upload profile picture."
      );
    }
  };

  const removeProfilePicture = async () => {
    if (!window.confirm("Are you sure you want to remove your profile picture?")) {
      return;
    }

    try {
      const response = await API.delete("/users/profile/picture");

      const updatedUser = response.data.user || response.data;

      setProfile(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      setProfilePictureFile(null);
      setProfilePicturePreview("");

      alert("Profile picture removed successfully!");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to remove profile picture."
      );
    }
  };

  const pagePaths = {
    dashboard: "/dashboard",
    browse: "/browse",
    share: "/share",
    myBooks: "/my-books",
    wishlist: "/wishlist",
    exchanges: "/exchanges",
    profile: "/profile"
  };

  const activePage =
    Object.keys(pagePaths).find(
      (key) => pagePaths[key] === location.pathname
    ) || "dashboard";

  const selectedBook = books.find(
    (book) => String(book.id) === location.pathname.split("/").pop()
  );

  const menuItems = [
    { label: "Dashboard", page: "dashboard", icon: "🏠" },
    { label: "Browse Books", page: "browse", icon: "📚" },
    { label: "Share a Book", page: "share", icon: "➕" },
    { label: "My Books", page: "myBooks", icon: "📖" },
    { label: "Wishlist", page: "wishlist", icon: "💙" },
    { label: "Exchange Requests", page: "exchanges", icon: "🔄" },
    { label: "My Profile", page: "profile", icon: "👤" }
  ];

  const filteredBooks = books.filter((book) => {
    const searchText = search.toLowerCase();

    return (
      book.title?.toLowerCase().includes(searchText) ||
      book.author?.toLowerCase().includes(searchText) ||
      book.category?.toLowerCase().includes(searchText)
    );
  });

  const openPage = (page) => {
    navigate(pagePaths[page] || "/dashboard");
  };

  const browseCategory = (category) => {
    setSearch(category);
    navigate("/browse");
  };

  const addToWishlist = (book) => {
    const alreadyAdded = wishlist.some(
      (item) => String(item.id) === String(book.id)
    );

    if (alreadyAdded) {
      setWishlist((current) =>
        current.filter((item) => String(item.id) !== String(book.id))
      );
    } else {
      setWishlist((current) => [...current, book]);
    }
  };

  const requestExchange = async (book) => {
    if (!offeredTitle.trim() || !offeredAuthor.trim()) {
      alert("Please enter the title and author of the book you are offering.");
      return;
    }

    if (!book._id) {
      alert("Please select a book shared by a registered user.");
      return;
    }

    try {
      await API.post("/exchanges", {
        book: book.id,
        offeredBook: {
          title: offeredTitle.trim(),
          author: offeredAuthor.trim(),
          condition: offeredCondition
        },
        message: requestMessage
      });

      alert("Your exchange request has been sent successfully!");

      setOfferedTitle("");
      setOfferedAuthor("");
      setOfferedCondition("Good");
      setRequestMessage("I would like to exchange this book.");

      await fetchExchangeRequests();
      navigate("/exchanges");
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to send exchange request. Please try again."
      );
    }
  };

  const updateExchangeRequest = async (requestId, status) => {
    try {
      await API.put(`/exchanges/${requestId}`, { status });

      alert(`Exchange request ${status.toLowerCase()} successfully!`);

      await fetchExchangeRequests();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to update the exchange request."
      );
    }
  };

  const deleteExchangeRequest = async (requestId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this exchange request? It will disappear from both users' accounts."
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/exchanges/${requestId}`);

      alert("Exchange request deleted successfully!");

      await fetchExchangeRequests();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete the exchange request."
      );
    }
  };

  // Update book availability
  const toggleAvailability = async (book) => {
    try {
      await API.put(`/books/${book._id}/availability`, {
        available: !book.available
      });

      await fetchBooks();
      await fetchMyBooks();

      alert(
        book.available
          ? "Book marked as unavailable."
          : "Book marked as available."
      );
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to update book availability."
      );
    }
  };

  const deleteBook = async (bookId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/books/${bookId}`);

      alert("Book deleted successfully!");

      await fetchBooks();
      await fetchMyBooks();
    } catch (error) {
      alert(
        error.response?.data?.message ||
        "Unable to delete book."
      );
    }
  };

  // Update an existing book cover
  const updateBookCover = async (book, event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Please select an image smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    try {
      const formData = new FormData();
      formData.append("image", file);

      await API.put(`/books/${book._id}/image`, formData);

      alert(`Cover image for "${book.title}" updated successfully!`);

      await fetchBooks();
      await fetchMyBooks();
    } catch (error) {
      console.log("BOOK COVER UPDATE ERROR:", error);
      console.log("SERVER RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "Unable to update book cover."
      );
    } finally {
      event.target.value = "";
    }
  };

  const addBook = async (event) => {
    event.preventDefault();

    if (!newTitle.trim() || !newAuthor.trim()) {
      alert("Please enter the book title and author.");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", newTitle.trim());
      formData.append("author", newAuthor.trim());
      formData.append("category", newCategory);

      if (newImage) {
        formData.append("image", newImage);
      }

      await API.post("/books", formData);

      alert("Your book has been shared successfully!");

      setNewTitle("");
      setNewAuthor("");
      setNewCategory("Fiction");
      setNewImage(null);
      setImagePreview("");

      await fetchBooks();
      await fetchMyBooks();

      navigate("/my-books");
    } catch (error) {
      console.log("BOOK UPLOAD ERROR:", error);
      console.log("SERVER RESPONSE:", error.response?.data);

      alert(
        error.response?.data?.message ||
        "Unable to share your book. Please try again."
      );
    }
  };

  // Save profile details without sending the profile picture again
  const saveProfile = async () => {
    try {
      const profileDetails = {
        name: profile?.name || "",
        phone: profile?.phone || "",
        whatsapp: profile?.whatsapp || "",
        city: profile?.city || "",
        preferredContact: profile?.preferredContact || "WhatsApp",
        bio: profile?.bio || ""
      };

      const response = await API.put(
        "/users/profile",
        profileDetails
      );

      const serverUser = response.data.user || response.data;

      const updatedProfile = {
        ...profile,
        ...serverUser,
        ...profileDetails
      };

      setProfile(updatedProfile);

      localStorage.setItem(
        "user",
        JSON.stringify(updatedProfile)
      );

      setProfileMessage("Profile updated successfully!");

      setTimeout(() => setProfileMessage(""), 3000);

    } catch (error) {
      console.log("PROFILE UPDATE ERROR:", error);
      console.log("SERVER RESPONSE:", error.response?.data);

      setProfileMessage(
        error.response?.data?.message ||
        "Unable to update profile."
      );
    }
  };

  const updateProfileField = (field, value) => {
    setProfile((current) => ({
      ...current,
      [field]: value
    }));
  };

  const renderBookCards = (bookList) => {
    if (!bookList.length) {
      return (
        <div className="empty-message">
          <h3>📚 No books found</h3>
          <p>
            No books have been shared yet. Be the first to share a book!
          </p>
          <button onClick={() => navigate("/share")}>
            + Share a Book
          </button>
        </div>
      );
    }

    return (
      <div className="book-container">
        {bookList.map((book) => (
          <div className="book-card" key={book.id}>
            <img
              src={getBookImageUrl(book.image)}
              alt={book.title}
              onError={(event) => {
                event.currentTarget.src =
                  "https://placehold.co/300x400?text=Book+Cover";
              }}
            />

            <div className="book-card-content">
              <h3>{book.title}</h3>
              <p>By {book.author}</p>
              <p>📚 {book.category}</p>

              <p>
                Status: {book.available ? "Available" : "Unavailable"}
              </p>

              <div className="book-card-buttons">
                <button onClick={() => navigate(`/book/${book.id}`)}>
                  View Details
                </button>

                <button onClick={() => addToWishlist(book)}>
                  {wishlist.some(
                    (item) => String(item.id) === String(book.id)
                  )
                    ? "💙 Wishlisted"
                    : "♡ Wishlist"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderExchangeRequests = () => {
    if (!exchangeRequests.length) {
      return (
        <div className="empty-message">
          <h3>📬 No exchange requests yet</h3>
          <p>Your book exchange requests will appear here.</p>
          <button onClick={() => navigate("/browse")}>
            Browse Books
          </button>
        </div>
      );
    }

    return (
      <div className="exchange-request-container">
        {exchangeRequests.map((request) => {
          const currentUserId = String(
            profile?._id || profile?.id || ""
          );

          const requesterId = String(
            request.requester?._id || request.requester || ""
          );

          const ownerId = String(
            request.owner?._id || request.owner || ""
          );

          const isRequester = currentUserId === requesterId;
          const isOwner = currentUserId === ownerId;

          const requestedBook =
            request.book?.title || "Requested book";

          const offeredBook = request.offeredBook || {};

          return (
            <div className="exchange-request-card" key={request._id}>
              <h3>🔄 Exchange Request</h3>

              <div className="exchange-book-details">
                <h4>📖 Book Requested</h4>
                <p>
                  <strong>Title:</strong> {requestedBook}
                </p>
                <p>
                  <strong>Author:</strong>{" "}
                  {request.book?.author || "Not available"}
                </p>
              </div>

              <div className="exchange-book-details">
                <h4>🎁 Book Offered in Return</h4>
                <p>
                  <strong>Title:</strong>{" "}
                  {offeredBook.title || "Not provided"}
                </p>
                <p>
                  <strong>Author:</strong>{" "}
                  {offeredBook.author || "Not provided"}
                </p>
                <p>
                  <strong>Condition:</strong>{" "}
                  {offeredBook.condition || "Not provided"}
                </p>
              </div>

              <p>
                <strong>Message:</strong>{" "}
                {request.message || "No message"}
              </p>

              <p>
                <strong>Requested by:</strong>{" "}
                {request.requesterName || "Member"}
              </p>

              <p>
                <strong>Book owner:</strong>{" "}
                {request.ownerName || "Member"}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                <span className={`status-${request.status?.toLowerCase()}`}>
                  {request.status || "Pending"}
                </span>
              </p>

              {isOwner && request.status === "Pending" && (
                <div className="exchange-actions">
                  <button
                    onClick={() =>
                      updateExchangeRequest(request._id, "Accepted")
                    }
                  >
                    Accept
                  </button>

                  <button
                    onClick={() =>
                      updateExchangeRequest(request._id, "Rejected")
                    }
                  >
                    Reject
                  </button>
                </div>
              )}

              {request.status === "Accepted" && (
                <div className="contact-details">
                  <h4>📞 Contact Details</h4>

                  <p>
                    <strong>Requester:</strong>{" "}
                    {request.requesterContact?.name || "Not available"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {request.requesterContact?.email || "Not available"}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {request.requesterContact?.phone || "Not provided"}
                  </p>

                  <p>
                    <strong>WhatsApp:</strong>{" "}
                    {request.requesterContact?.whatsapp || "Not provided"}
                  </p>

                  <p>
                    <strong>City:</strong>{" "}
                    {request.requesterContact?.city || "Not provided"}
                  </p>

                  <hr />

                  <p>
                    <strong>Owner:</strong>{" "}
                    {request.ownerContact?.name || "Not available"}
                  </p>

                  <p>
                    <strong>Email:</strong>{" "}
                    {request.ownerContact?.email || "Not available"}
                  </p>

                  <p>
                    <strong>Phone:</strong>{" "}
                    {request.ownerContact?.phone || "Not provided"}
                  </p>

                  <p>
                    <strong>WhatsApp:</strong>{" "}
                    {request.ownerContact?.whatsapp || "Not provided"}
                  </p>

                  <p>
                    <strong>City:</strong>{" "}
                    {request.ownerContact?.city || "Not provided"}
                  </p>
                </div>
              )}

              {(isRequester || isOwner) && (
                <button
                  className="delete-request-button"
                  onClick={() => deleteExchangeRequest(request._id)}
                >
                  🗑 Delete Request
                </button>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  const loggedIn = Boolean(localStorage.getItem("token"));

  if (!loggedIn) {
    return <Auth />;
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo" onClick={() => navigate("/dashboard")}>
          📚 BookLoop
        </div>

        <div className="navbar-search">
          <input
            type="text"
            placeholder="Search books or authors..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") navigate("/browse");
            }}
          />

          <button onClick={() => navigate("/browse")}>
            🔍 Search
          </button>
        </div>

        <div className="navbar-user">
          <img
            src={
              profile?.profilePicture ||
              "https://placehold.co/100x100?text=User"
            }
            alt="Profile"
            onError={(event) => {
              event.currentTarget.src =
                "https://placehold.co/100x100?text=User";
            }}
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              objectFit: "cover",
              border: "2px solid #DCEAF2"
            }}
          />

          <span>Welcome, {profile?.name || "Member"}</span>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              navigate("/");
              window.location.reload();
            }}
          >
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-layout">
        <aside className="sidebar">
          <h3>Menu</h3>

          {menuItems.map((item) => (
            <button
              key={item.page}
              className={activePage === item.page ? "active-menu" : ""}
              onClick={() => openPage(item.page)}
            >
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div
            style={{
              marginTop: "30px",
              padding: "15px",
              borderRadius: "12px",
              background: "#EAF5FB",
              color: "#24445F"
            }}
          >
            <h4 style={{ marginTop: 0 }}>📚 BookLoop</h4>
            <p style={{ fontSize: "13px", lineHeight: 1.5 }}>
              Share your books and discover stories from other readers.
            </p>
          </div>
        </aside>

        <main className="main-content">
          <div className="page-heading">
            <h1>
              {activePage === "dashboard"
                ? "Dashboard"
                : menuItems.find((item) => item.page === activePage)?.label ||
                  "BookLoop"}
            </h1>

            <p>Discover books. Share stories. Exchange knowledge.</p>
          </div>

          {location.pathname === "/dashboard" && (
            <>
              <section className="banner">
                <h2>Welcome to BookLoop! 📚</h2>
                <p>
                  Give a book, get a book. Connect with readers and exchange
                  your favourite stories.
                </p>
                <button onClick={() => navigate("/browse")}>
                  Explore Books →
                </button>
              </section>

              <section className="stats">
                <div className="stat-card">
                  <h2>{books.length}</h2>
                  <p>Available Books</p>
                  <span>📚</span>
                </div>

                <div className="stat-card">
                  <h2>{myBooks.length}</h2>
                  <p>My Shared Books</p>
                  <span>📖</span>
                </div>

                <div className="stat-card">
                  <h2>{wishlist.length}</h2>
                  <p>Wishlist</p>
                  <span>💙</span>
                </div>

                <div className="stat-card">
                  <h2>{exchangeRequests.length}</h2>
                  <p>Exchange Requests</p>
                  <span>🔄</span>
                </div>
              </section>

              <section style={{ marginTop: "30px", marginBottom: "30px" }}>
                <h2>Explore Categories</h2>
                <p>Find your next favourite book by category.</p>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(115px, 1fr))",
                    gap: "14px",
                    marginTop: "18px"
                  }}
                >
                  {categories.map((category) => (
                    <button
                      key={category.name}
                      onClick={() => browseCategory(category.name)}
                      style={{
                        padding: "18px 10px",
                        border: "1px solid #DCEAF2",
                        borderRadius: "14px",
                        background: "#FFFFFF",
                        color: "#24445F",
                        cursor: "pointer",
                        fontWeight: "600",
                        fontSize: "14px",
                        boxShadow: "0 3px 12px rgba(36,68,95,0.06)"
                      }}
                    >
                      <span
                        style={{
                          display: "block",
                          fontSize: "27px",
                          marginBottom: "8px"
                        }}
                      >
                        {category.icon}
                      </span>
                      {category.name}
                    </button>
                  ))}
                </div>
              </section>

              <section style={{ marginTop: "35px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px"
                  }}
                >
                  <div>
                    <h2>Recently Added Books</h2>
                    <p>Discover books shared by our reading community.</p>
                  </div>

                  <button onClick={() => navigate("/browse")}>
                    View All Books →
                  </button>
                </div>

                {renderBookCards(books.slice(0, 8))}
              </section>
            </>
          )}

          {location.pathname === "/browse" && (
            <section>
              <h2>📚 Browse Books</h2>

              {search && (
                <button onClick={() => setSearch("")}>
                  Clear Search ✕
                </button>
              )}

              {renderBookCards(filteredBooks)}
            </section>
          )}

          {/* My Books with compact Update Cover button */}
          {location.pathname === "/my-books" && (
            <section>
              <h2>📖 My Shared Books</h2>

              {!myBooks.length ? (
                <div className="empty-message">
                  <h3>You have not shared any books yet.</h3>
                  <p>Share a book and let another reader enjoy it!</p>
                  <button onClick={() => navigate("/share")}>
                    + Share a Book
                  </button>
                </div>
              ) : (
                <div className="book-container">
                  {myBooks.map((book) => (
                    <div className="book-card" key={book._id}>
                      <img
                        src={getBookImageUrl(book.image)}
                        alt={book.title}
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://placehold.co/300x400?text=Book+Cover";
                        }}
                      />

                      <div className="book-card-content">
                        <h3>{book.title}</h3>
                        <p>By {book.author}</p>

                        <p>
                          Status:{" "}
                          {book.available ? "Available" : "Unavailable"}
                        </p>

                        <button onClick={() => toggleAvailability(book)}>
                          {book.available
                            ? "Mark Unavailable"
                            : "Mark Available"}
                        </button>

                        <div className="update-cover-container">
                          <label
                            htmlFor={`cover-${book._id}`}
                            className="update-cover-label"
                          >
                            🖼️ Update Cover
                          </label>

                          <input
                            id={`cover-${book._id}`}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={(event) =>
                              updateBookCover(book, event)
                            }
                          />
                        </div>

                        <button onClick={() => deleteBook(book._id)}>
                          🗑 Delete Book
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {location.pathname === "/wishlist" && (
            <section>
              <h2>💙 My Wishlist</h2>
              {renderBookCards(wishlist)}
            </section>
          )}

          {location.pathname === "/exchanges" && (
            <section>
              <h2>🔄 Exchange Requests</h2>
              {renderExchangeRequests()}
            </section>
          )}

          {location.pathname === "/share" && (
            <section className="share-section">
              <h2>➕ Share a Book</h2>

              <p>
                Share a book you are willing to exchange with another reader.
              </p>

              <form onSubmit={addBook}>
                <label>Book Title</label>
                <input
                  type="text"
                  placeholder="Enter book title"
                  value={newTitle}
                  onChange={(event) => setNewTitle(event.target.value)}
                  required
                />

                <label>Author</label>
                <input
                  type="text"
                  placeholder="Enter author name"
                  value={newAuthor}
                  onChange={(event) => setNewAuthor(event.target.value)}
                  required
                />

                <label>Category</label>
                <select
                  value={newCategory}
                  onChange={(event) => setNewCategory(event.target.value)}
                >
                  <option value="Fiction">Fiction</option>
                  <option value="Non-Fiction">Non-Fiction</option>
                  <option value="Science">Science</option>
                  <option value="Technology">Technology</option>
                  <option value="Self-Help">Self-Help</option>
                  <option value="Biography">Biography</option>
                  <option value="Fantasy">Fantasy</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>

                <label>Book Cover Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Book preview"
                    className="image-preview"
                  />
                )}

                <button type="submit">Share Book</button>
              </form>
            </section>
          )}

          {location.pathname === "/profile" && (
            <section className="profile-section">
              <h2>👤 My Profile</h2>

              {profileMessage && (
                <p style={{ color: "green", fontWeight: "600" }}>
                  {profileMessage}
                </p>
              )}

              <div
                style={{
                  textAlign: "center",
                  marginBottom: "30px",
                  padding: "25px",
                  background: "#F4F9FC",
                  borderRadius: "15px"
                }}
              >
                <img
                  src={
                    profilePicturePreview ||
                    profile?.profilePicture ||
                    "https://placehold.co/150x150?text=Profile"
                  }
                  alt="Your profile"
                  onError={(event) => {
                    event.currentTarget.src =
                      "https://placehold.co/150x150?text=Profile";
                  }}
                  style={{
                    width: "140px",
                    height: "140px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "4px solid white",
                    boxShadow: "0 3px 12px rgba(0,0,0,0.15)"
                  }}
                />

                <h3>{profile?.name || "Your Name"}</h3>
                <p>Update your profile picture</p>

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleProfilePictureChange}
                  style={{
                    display: "block",
                    margin: "15px auto",
                    maxWidth: "100%"
                  }}
                />

                {profilePictureFile && (
                  <button onClick={uploadProfilePicture}>
                    📸 Upload Picture
                  </button>
                )}

                {profile?.profilePicture && (
                  <button
                    onClick={removeProfilePicture}
                    style={{
                      marginLeft: "10px",
                      background: "#DC3545",
                      color: "white"
                    }}
                  >
                    🗑 Remove Picture
                  </button>
                )}
              </div>

              <label>Name</label>
              <input
                type="text"
                value={profile?.name || ""}
                onChange={(event) =>
                  updateProfileField("name", event.target.value)
                }
              />

              <label>Email</label>
              <input
                type="email"
                value={profile?.email || ""}
                disabled
              />

              <label>Phone</label>
              <input
                type="text"
                value={profile?.phone || ""}
                onChange={(event) =>
                  updateProfileField("phone", event.target.value)
                }
              />

              <label>WhatsApp</label>
              <input
                type="text"
                value={profile?.whatsapp || ""}
                onChange={(event) =>
                  updateProfileField("whatsapp", event.target.value)
                }
              />

              <label>City</label>
              <input
                type="text"
                value={profile?.city || ""}
                onChange={(event) =>
                  updateProfileField("city", event.target.value)
                }
              />

              <button onClick={saveProfile}>
                Save Profile
              </button>
            </section>
          )}

          {location.pathname.startsWith("/book/") && (
            <section className="book-details">
              {selectedBook ? (
                <>
                  <button onClick={() => navigate("/browse")}>
                    ← Back to Books
                  </button>

                  <div className="book-details-content">
                    <img
                      src={getBookImageUrl(selectedBook.image)}
                      alt={selectedBook.title}
                      onError={(event) => {
                        event.currentTarget.src =
                          "https://placehold.co/300x400?text=Book+Cover";
                      }}
                    />

                    <div>
                      <h2>{selectedBook.title}</h2>

                      <p>
                        <strong>Author:</strong> {selectedBook.author}
                      </p>

                      <p>
                        <strong>Category:</strong> {selectedBook.category}
                      </p>

                      <p>
                        <strong>Condition:</strong>{" "}
                        {selectedBook.condition || "Good"}
                      </p>

                      <p>
                        <strong>Status:</strong>{" "}
                        {selectedBook.available
                          ? "Available"
                          : "Unavailable"}
                      </p>

                      <button onClick={() => addToWishlist(selectedBook)}>
                        {wishlist.some(
                          (item) =>
                            String(item.id) === String(selectedBook.id)
                        )
                          ? "💙 Remove from Wishlist"
                          : "♡ Add to Wishlist"}
                      </button>

                      {selectedBook._id &&
                        selectedBook.available &&
                        String(
                          selectedBook.owner?._id || selectedBook.owner
                        ) !== String(profile?._id || profile?.id) && (
                          <div className="request-exchange-form">
                            <h3>🔄 Request a Book Exchange</h3>

                            <p>
                              Enter the details of the book you want to
                              offer in return.
                            </p>

                            <label>Your Book Title</label>
                            <input
                              type="text"
                              placeholder="Enter your book title"
                              value={offeredTitle}
                              onChange={(event) =>
                                setOfferedTitle(event.target.value)
                              }
                            />

                            <label>Your Book Author</label>
                            <input
                              type="text"
                              placeholder="Enter your book author"
                              value={offeredAuthor}
                              onChange={(event) =>
                                setOfferedAuthor(event.target.value)
                              }
                            />

                            <label>Book Condition</label>
                            <select
                              value={offeredCondition}
                              onChange={(event) =>
                                setOfferedCondition(event.target.value)
                              }
                            >
                              <option value="New">New</option>
                              <option value="Like New">Like New</option>
                              <option value="Good">Good</option>
                              <option value="Fair">Fair</option>
                            </select>

                            <label>Message to Owner</label>
                            <textarea
                              value={requestMessage}
                              onChange={(event) =>
                                setRequestMessage(event.target.value)
                              }
                              placeholder="Write a message to the book owner"
                            />

                            <button
                              onClick={() => requestExchange(selectedBook)}
                            >
                              Send Exchange Request
                            </button>
                          </div>
                        )}

                      {!selectedBook.available && (
                        <p>This book is currently unavailable.</p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <p>Book not found.</p>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Auth />} />
      <Route path="/register" element={<Auth />} />
      <Route path="*" element={<BookLoop />} />
    </Routes>
  );
}

export default App;
