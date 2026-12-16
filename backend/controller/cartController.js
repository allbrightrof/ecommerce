const Cart = require('../model/cart');
const Product = require('../model/product');
const mongoose = require('mongoose');


const addToCart = async (req, res) => {
    const { cartId, productId, quantity } = req.body;
    if(!cartId || !productId) {
        return res.status(400).json({
            message: "cartId and productId are required"
        });
    }
   if(!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
            message: "Invalid productId"
        });
    }
   if(quantity !== undefined && (!Number.isInteger(quantity) || quantity < 1)) {
        return res.status(400).json({
            message: "Quantity must be a positive integer"
        });
    }
    try {
       
        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }


        let cart = await Cart.findOne({ cartId });

        if (!cart) {
            cart = await Cart.create({
                cartId,
                items: [{
                    product: productId,
                    quantity: quantity || 1
                }]
            });

            return res.status(201).json({
                message: "Cart created and item added",
                cart
            });
        }

       
        const existingItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (existingItem) {
            existingItem.quantity += Number(quantity || 1);
        } else {
            cart.items.push({
                product: productId,
                quantity: Number(quantity || 1)
            });
        }

        await cart.save();

        res.status(200).json({
            message: "Item added to cart",
            cart
        });

    } catch (error) {
        res.status(400).json({
            message: "Error adding item to cart",
            error: error.message
        });
    }
};




const getCartItems = async (req, res) => {
    const { cartId } = req.params;
       
    if (typeof cartId !== 'string' || !cartId.trim()) {
        return res.status(400).json({
            message: "Valid cartId is required"
        });
    }

    try {
        const cart = await Cart.findOne({ cartId })
            .populate('items.product');

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

        let totalAmount = 0;

        const items = cart.items.map(item => {
            const product = item.product;

            if (!product) {
                return {
                    product: null,
                    quantity: item.quantity,
                    subtotal: 0
                };
            }

            const priceInKobo = product.get('price', null, {
                getters: false
            });

            const subtotal = priceInKobo * item.quantity;

            totalAmount += subtotal;

            return {
                product,
                quantity: item.quantity,
                subtotal
            };
        });

        res.status(200).json({
            cartId: cart.cartId,
            items,
            totalAmount
        });

    } catch (error) {
        res.status(400).json({
            message: 'Error fetching cart items',
            error: error.message
        });
    }
};


const updateCartItem = async (req, res) => {
    const { cartId, productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
        return res.status(400).json({
            message: "Invalid productId"
        });
    }

    
    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            message: "Quantity must be a positive integer"
        });
    }

    try {
        const cart = await Cart.findOne({ cartId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const cartItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        cartItem.quantity = quantity;

        await cart.save();

        return res.status(200).json({
            message: "Cart quantity updated successfully",
            cart
        });

    } catch (error) {
        return res.status(400).json({
            message: "Error updating cart item",
            error: error.message
        });
    }
};

const removeCartItem = async (req, res) => {
    const { cartId, productId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
        message: "Invalid productId"
    });
}
    try {
        const cart = await Cart.findOne({ cartId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const cartItem = cart.items.find(
            item => item.product.toString() === productId
        );

        if (!cartItem) {
            return res.status(404).json({
                message: "Product not found in cart"
            });
        }

        cart.items = cart.items.filter(
            item => item.product.toString() !== productId
        );

        await cart.save();

        res.status(200).json({
            message: "Item removed from cart successfully",
            cart
        });

    } catch (error) {
        res.status(400).json({
            message: "Error removing item from cart",
            error: error.message
        });
    }
};

const clearCart = async (req, res) => {
    const { cartId } = req.params;
    if (typeof cartId !== 'string' || !cartId.trim()) {
    return res.status(400).json({
        message: "Valid cartId is required"
    });
}
    try {
        const cart = await Cart.findOne({ cartId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }
        cart.items = [];

        await cart.save();

        res.status(200).json({
            message: "Cart cleared successfully",
            cart
        });

    } catch (error) {
        res.status(400).json({
            message: "Error clearing cart",
            error: error.message
        });
    }
};

module.exports = { addToCart, getCartItems , updateCartItem, removeCartItem, clearCart };