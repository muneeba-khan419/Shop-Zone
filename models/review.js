const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    reviewText: {
        type: String,
        required: true
    }

});

module.exports = mongoose.model("Review", reviewSchema);