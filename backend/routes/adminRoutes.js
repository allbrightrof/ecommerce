const express = require('express');
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
    adminLogin,
    getAllOrders,
    getSingleOrder,
    updateOrderStatus
} = require('../controller/adminController')
/* console.log('protect:', typeof protect);
console.log('adminOnly:', typeof adminOnly);
console.log('adminLogin:', typeof adminLogin);
console.log('getAllOrders:', typeof getAllOrders);
console.log('getSingleOrder:', typeof getSingleOrder);
console.log('updateOrderStatus:', typeof updateOrderStatus);*/
router.post('/login', adminLogin);
router.get('/orders', protect, adminOnly, getAllOrders);
router.get('/orders/:orderId', protect, adminOnly, getSingleOrder);
router.patch('/orders/:orderId/status', protect, adminOnly, updateOrderStatus);

module.exports = router;