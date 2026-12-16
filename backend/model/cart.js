const mongoose = require("mongoose");


const cartItemSchema = new mongoose.Schema({
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: [1, "Quantity cannot be less than 1"],
            default: 1
        }
});

const cartSchema = new mongoose.Schema({
    cartId: {
        type: String,
        required: true,
        unique: true
    },
    user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
},
    items: [cartItemSchema]
}, {
    timestamps: true
})

const Cart = mongoose.model("Cart", cartSchema);

module.exports = Cart;