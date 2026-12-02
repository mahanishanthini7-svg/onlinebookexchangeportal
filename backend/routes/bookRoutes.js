
const express = require("express");
const router = express.Router();

const Book = require("../models/Book");

// API 1: Get all books
router.get("/", async (req, res) => {
    try {
        const books = await Book.find();
        res.status(200).json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// API 2: Add a new book
router.post("/", async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();

        res.status(201).json({
            message: "Book added successfully!",
            book: savedBook
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// API 3: Get book by ID
router.get("/:id", async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        res.status(200).json(book);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
