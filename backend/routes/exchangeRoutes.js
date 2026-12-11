
const express = require("express");
const router = express.Router();

const Exchange = require("../models/Exchange");
const Book = require("../models/Book");
const User = require("../models/User");
const protect = require("../middleware/authMiddleware");

// Return safe contact details
function contactDetails(user) {
    if (!user) return null;

    return {
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        whatsapp: user.whatsapp || "",
        city: user.city || "",
        preferredContact: user.preferredContact || "WhatsApp"
    };
}

// API 1: Send Exchange Request
router.post("/", protect, async (req, res) => {
    try {
        const { book, offeredBook, message } = req.body;

        if (!book) {
            return res.status(400).json({
                message: "Book ID is required"
            });
        }

        if (!offeredBook?.title || !offeredBook?.author) {
            return res.status(400).json({
                message: "Please provide the book you are offering in return"
            });
        }

        const existingBook = await Book.findById(book);

        if (!existingBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        if (existingBook.available === false) {
            return res.status(400).json({
                message: "This book is currently unavailable"
            });
        }

        if (String(existingBook.owner) === String(req.user.id)) {
            return res.status(400).json({
                message: "You cannot request your own book"
            });
        }

        const existingRequest = await Exchange.findOne({
            book,
            requester: req.user.id,
            status: "Pending"
        });

        if (existingRequest) {
            return res.status(400).json({
                message: "You have already requested this book"
            });
        }

        const exchange = new Exchange({
            book,
            requester: req.user.id,
            owner: existingBook.owner,
            offeredBook: {
                title: offeredBook.title.trim(),
                author: offeredBook.author.trim(),
                condition: offeredBook.condition || "Good"
            },
            message: message || "I would like to exchange this book.",
            status: "Pending"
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

// API 2: Get Exchange Requests
router.get("/", protect, async (req, res) => {
    try {
        const requests = await Exchange.find({
            $or: [
                { requester: req.user.id },
                { owner: req.user.id }
            ]
        })
            .populate("book")
            .sort({ createdAt: -1 });

        const result = await Promise.all(
            requests.map(async (request) => {
                const requestData = request.toObject();

                const requesterUser = await User.findById(
                    request.requester
                );

                const ownerUser = await User.findById(
                    request.owner
                );

                requestData.role =
                    String(request.owner) === String(req.user.id)
                        ? "Owner"
                        : "Requester";

                requestData.requesterName =
                    requesterUser?.name || "BookLoop member";

                requestData.ownerName =
                    ownerUser?.name || "BookLoop member";

                // Contact details are shared only after acceptance
                if (request.status === "Accepted") {
                    requestData.requesterContact =
                        contactDetails(requesterUser);

                    requestData.ownerContact =
                        contactDetails(ownerUser);
                }

                return requestData;
            })
        );

        res.status(200).json(result);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 3: Delete Exchange Request
router.delete("/:id", protect, async (req, res) => {
    try {
        const request = await Exchange.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Exchange request not found"
            });
        }

        const isRequester =
            String(request.requester) === String(req.user.id);

        const isOwner =
            String(request.owner) === String(req.user.id);

        if (!isRequester && !isOwner) {
            return res.status(403).json({
                message: "You are not allowed to delete this request"
            });
        }

        await Exchange.findByIdAndDelete(req.params.id);

        res.status(200).json({
            message: "Exchange request deleted successfully for both users!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 4: Accept or Reject Request
router.put("/:id", protect, async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Accepted", "Rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid request status"
            });
        }

        const request = await Exchange.findById(req.params.id);

        if (!request) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        if (String(request.owner) !== String(req.user.id)) {
            return res.status(403).json({
                message: "Only the book owner can update this request"
            });
        }

        if (request.status !== "Pending") {
            return res.status(400).json({
                message: "This request has already been processed"
            });
        }

        request.status = status;
        await request.save();

        res.status(200).json({
            message: `Request ${status.toLowerCase()} successfully!`,
            request
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});

module.exports = router;
