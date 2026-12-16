const User = require("../model/user");
const bcrypt = require('bcryptjs');
const createToken = require("../utils/jwt");
const Order = require("../model/order");
const mongoose = require('mongoose');
const adminLogin = async (req , res) => {
    try{
      const {email , password} = req.body;
     const user = await User.findOne({email , role : "admin"});
     if(!user){
        throw Error('Admin user not found');
     }
        const isMatch = await bcrypt.compare(password , user.password);
        if(!isMatch){
            throw Error('Invalid password');
        }
        const token = createToken(user._id);
        res.status(200).json({id : user._id, email : user.email, token});
    } catch(error){
        console.log('Error in adminLogin:' , error);
        res.status(400).json({error: error.message});
    }
}
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: 'Orders fetched successfully',
            totalOrders: orders.length,
            orders
        });

    } catch (error) {
        console.log('Error fetching orders:', error.message);

        return res.status(500).json({
            message: 'Unable to fetch orders'
        });
    }
};

const getSingleOrder = async (req, res) => {
    try {
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        const order = await Order.findById(orderId)
            .populate('user', 'name email');

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        return res.status(200).json({
            message: 'Order fetched successfully',
            order
        });

    } catch (error) {
        console.log('Error fetching order:', error.message);

        return res.status(500).json({
            message: 'Unable to fetch order'
        });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        // Validate order ID
        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                message: 'Invalid order ID'
            });
        }

        // Validate the new status
        const allowedStatuses = [
            'pending',
            'processing',
            'shipped',
            'delivered',
            'cancelled'
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: 'Invalid order status'
            });
        }

        // Find the order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                message: 'Order not found'
            });
        }

        // Update the order
        order.status = status;
        await order.save();

        return res.status(200).json({
            message: 'Order status updated successfully',
            order
        });

    } catch (error) {
        console.log('Error updating order status:', error.message);

        return res.status(500).json({
            message: 'Unable to update order status'
        });
    }
};

module.exports = { adminLogin, getAllOrders, getSingleOrder, updateOrderStatus};