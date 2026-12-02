
const mongoose = require("mongoose");

const exchangeSchema = new mongoose.Schema({
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Book",
        required: true
    },
    requester: {
        type: String,
        required: true
    },
    owner: {
        type: String,
        required: true
    },
    message: {
        type: String
    },
    status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected"],
        default: "Pending"
    }
}, {
    timestamps: true
});

const Exchange = mongoose.model("Exchange", exchangeSchema);

module.exports = Exchange;
