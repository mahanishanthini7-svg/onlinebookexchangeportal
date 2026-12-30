
const express = require("express");
const router = express.Router();
const multer = require("multer");

const Book = require("../models/Book");
const protect = require("../middleware/authMiddleware");
const cloudinary = require("../config/cloudinary");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG, WEBP and GIF images are allowed."));
        }
    }
});

const uploadToCloudinary = (file) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: "bookloop/books",
                resource_type: "image"
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

// GET: All books
router.get("/", async (req, res) => {
    try {
        const books = await Book.find().sort({ createdAt: -1 });
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET: My books
router.get("/my-books", protect, async (req, res) => {
    try {
        const books = await Book.find({ owner: req.user.id })
            .sort({ createdAt: -1 });

        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST: Add a new book
router.post("/", protect, upload.single("image"), async (req, res) => {
    try {
        const { title, author, category, description, condition } = req.body;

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

// PUT: Update an existing book's cover image
router.put("/:id/image", protect, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a cover image."
            });
        }

        const book = await Book.findOne({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!book) {
            return res.status(404).json({
                message: "Book not found or you are not the owner."
            });
        }

        const result = await uploadToCloudinary(req.file);

        book.image = result.secure_url;
        await book.save();

        res.json({
            message: "Book cover updated successfully!",
            book
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// PUT: Change availability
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

        res.json({ message: "Book deleted successfully!" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET: One book by ID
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

// Upload error handler
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError &&
        error.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            message: "Image size must be 5 MB or less."
        });
    }

    res.status(400).json({
        message: error.message || "Image upload failed."
    });
});

module.exports = router;
