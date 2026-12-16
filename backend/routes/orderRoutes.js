
const express = require('express');
const router = express.Router();

const {  createOrder,  getMyOrders,  getOrderById } = require('../controller/orderController');
const protect = require('../middleware/authMiddleware');


router.post('/', protect, createOrder);
router.get('/my-orders', protect , getMyOrders);
router.get('/:orderId', protect , getOrderById);


module.exports = router;
