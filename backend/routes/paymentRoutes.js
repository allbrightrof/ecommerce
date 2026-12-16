const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const {
    initializePayment,
    verifyPayment,
    paystackWebhook
} = require('../controller/paymentController');

router.post('/initialize', protect, initializePayment);
router.post('/verify', protect, verifyPayment);
router.post('/webhook', paystackWebhook);

module.exports = router;