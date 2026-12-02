
const express = require("express");
const router = express.Router();

const Exchange = require("../models/Exchange");
const Book = require("../models/Book");

// API 1: Send Exchange Request
router.post("/", async (req, res) => {
    try {
        const { book, requester, owner, message } = req.body;

        const existingBook = await Book.findById(book);

        if (!existingBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        const exchange = new Exchange({
            book,
            requester,
            owner,
            message
        });

        const savedExchange = await exchange.save();

        res.status(201).json({
            message: "Exchange request sent successfully!",
            exchange: savedExchange
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

// API 2: Get All Exchange Requests
router.get("/", async (req, res) => {
    try {
        const requests = await Exchange.find()
            .populate("book");

        res.status(200).json(requests);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 3: Update Request Status
router.put("/:id", async (req, res) => {
    try {
        const updatedRequest = await Exchange.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!updatedRequest) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        res.status(200).json({
            message: "Request updated successfully!",
            request: updatedRequest
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
