
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Book = require("../models/Book");
const protect = require("../middleware/authMiddleware");

// Create uploads folder automatically
const uploadPath = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath, { recursive: true });
}

// Configure image storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() + "-" + Math.round(Math.random() * 1E9);

        cb(
            null,
            uniqueName + path.extname(file.originalname).toLowerCase()
        );
    }
});

// Allow image files only
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG, WEBP and GIF images are allowed."));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// GET: Get all books
router.get("/", async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET: Get books shared by logged-in user
router.get("/my-books", protect, async (req, res) => {
    try {
        const books = await Book.find({
            owner: req.user.id
        }).sort({ createdAt: -1 });

        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Share a new book with an uploaded cover image
router.post("/", protect, upload.single("image"), async (req, res) => {
    try {
        const { title, author, category, description, condition } = req.body;

        if (!title || !author || !category) {
            return res.status(400).json({
                message: "Title, author and category are required."
            });
        }

        const book = new Book({
            title,
            author,
            category,
            description: description || "",
            condition: condition || "Good",
            image: req.file ? `/uploads/${req.file.filename}` : "",
            owner: req.user.id,
            available: true
        });

        const savedBook = await book.save();

        res.status(201).json({
            message: "Book shared successfully!",
            book: savedBook
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT: Change book availability
router.put("/:id/availability", protect, async (req, res) => {
    try {
        const book = await Book.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!book) {
            return res.status(404).json({
                message: "Book not found or you are not the owner."
            });
        }

        book.available = req.body.available;
        await book.save();

        res.json({
            message: "Book availability updated successfully!",
            book
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE: Delete a book shared by the logged-in user
router.delete("/:id", protect, async (req, res) => {
    try {
        const book = await Book.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!book) {
            return res.status(404).json({
                message: "Book not found or you are not the owner."
            });
        }

        res.json({
            message: "Book deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET: Get one book by ID
router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found."
            });
        }

        res.json(book);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Handle upload errors
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                message: "Image size must be 5 MB or less."
            });
        }
    }

    res.status(400).json({
        message: error.message || "Image upload failed."
    });
});

module.exports = router;
