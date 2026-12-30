
const express = require("express");
const router = express.Router();
const multer = require("multer");

const Book = require("../models/Book");
const protect = require("../middleware/authMiddleware");
const cloudinary = require("../config/cloudinary");

// Store uploaded image temporarily in memory
const storage = multer.memoryStorage();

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
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Upload image to Cloudinary
const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "bookloop/books",
                resource_type: "image"
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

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

// POST: Share a new book
router.post("/", protect, upload.single("image"), async (req, res) => {
    try {
        const {
            title,
            author,
            category,
            description,
            condition
        } = req.body;

        if (!title || !author || !category) {
            return res.status(400).json({
                message: "Title, author and category are required."
            });
        }

        let imageUrl = "";

        if (req.file) {
            const result = await uploadToCloudinary(req.file);
            imageUrl = result.secure_url;
        }

        const book = new Book({
            title,
            author,
            category,
            description: description || "",
            condition: condition || "Good",
            image: imageUrl,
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

// DELETE: Delete a book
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
