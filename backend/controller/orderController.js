const mongoose = require('mongoose');
const Order = require('../model/order');
const Cart = require('../model/cart');
const Product = require('../model/product');
const createOrder = async (req, res) => {
    try {
        const userId = req.user._id;
        const { cartId } = req.body;

        if (typeof cartId !== 'string' || !cartId.trim()) {
            return res.status(400).json({
                message: 'A valid cartId is required'
            });
        }

        const cart = await Cart.findOne({ cartId: cartId.trim() });

        if (!cart) {
            return res.status(404).json({
                message: 'Cart not found'
            });
        }

   
        if (cart.user && cart.user.toString() !== userId.toString()) {
            return res.status(403).json({
                message: 'You are not allowed to checkout this cart'
            });
        }

        if (!cart.items.length) {
            return res.status(400).json({
                message: 'Cannot create an order from an empty cart'
            });
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const item of cart.items) {
            const product = await Product.findById(item.product);

            if (!product) {
                return res.status(400).json({
                    message: 'A product in your cart no longer exists'
                });
            }

            const price = product.get('price', null, {
                getters: false
            });

            const subtotal = price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                price,
                quantity: item.quantity,
                subtotal
            });

            totalAmount += subtotal;
        }

        const order = await Order.create({
            user: userId,
            items: orderItems,
            totalAmount,
            status: 'pending',
            paymentStatus: 'unpaid'
        });

      
        cart.user = userId;
        cart.items = [];
        await cart.save();

        return res.status(201).json({
            message: 'Order created successfully',
            order
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error creating order',
            error: error.message
        });
    }
};

 

const getMyOrders = async (req, res) => {
    try {
        const userId = req.user._id;

        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(
            50,
            Math.max(1, parseInt(req.query.limit, 10) || 10)
        );

        const skip = (page - 1) * limit;

        const [orders, totalOrders] = await Promise.all([
            Order.find({ user: userId })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Order.countDocuments({ user: userId })
        ]);

        return res.status(200).json({
            message: 'Orders retrieved successfully',
            pagination: {
                page,
                limit,
                totalOrders,
                totalPages: Math.ceil(totalOrders / limit)
            },
            orders
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving orders',
            error: error.message
        });
    }
};


const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findOne({
            _id: orderId,
            user: userId
        });

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            message: 'Order retrieved successfully',
            order
        });

    } catch (error) {
        return res.status(500).json({
            message: 'Error retrieving order',
            error: error.message
        });
    }
};


module.exports = { createOrder, getMyOrders ,getOrderById};
