
const mongoose = require("mongoose");

const exchangeSchema = new mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
    },

    requester: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Details of the book offered by the requester
    offeredBook: {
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
        condition: {
            type: String,
            default: "Good"
        }
    },

    message: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected"],
        default: "Pending"
    }

}, { timestamps: true });

const Exchange = mongoose.model("Exchange", exchangeSchema);

module.exports = Exchange;
