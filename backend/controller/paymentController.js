
const crypto = require('crypto');
const mongoose = require('mongoose');
const axios = require('axios');

const Order = require('../model/order');
const User = require('../model/user');

const initializePayment = async (req, res) => {
    try {
        const userId = req.user._id;
        const { orderId } = req.body;

        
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

      
        if (order.status === 'cancelled') {
            return res.status(400).json({
                message: 'Cannot initialize payment for a cancelled order'
            });
        }

        if (order.paymentStatus === 'paid') {
            return res.status(400).json({
                message: 'This order has already been paid'
            });
        }

        // If a payment reference already exists, verify its status with Paystack first
        // so we never double-charge an already-completed or in-progress transaction.
        if (order.paymentReference) {
            try {
                const existingVerify = await axios.get(
                    `https://api.paystack.co/transaction/verify/${encodeURIComponent(order.paymentReference)}`,
                    {
                        headers: {
                            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
                        },
                        timeout: 10000
                    }
                );

                const existingTx = existingVerify.data?.data;

                if (
                    existingTx &&
                    existingTx.status === 'success' &&
                    existingTx.reference === order.paymentReference &&
                    existingTx.amount === order.totalAmount &&
                    existingTx.currency === 'NGN'
                ) {
                    order.paymentStatus = 'paid';
                    await order.save();

                    return res.status(409).json({
                        message: 'Payment was already completed for this order',
                        alreadyPaid: true,
                        orderId: order._id
                    });
                }

                if (
                    existingTx &&
                    ['processing', 'queued'].includes(existingTx.status)
                ) {
                    return res.status(409).json({
                        message: 'A payment is currently settling for this order. Please wait a moment and check your order status.'
                    });
                }
                // Status is ongoing / pending (interrupted before completion), abandoned, failed, or reversed —
                // safe to issue a fresh payment reference so the customer can reach Paystack checkout.
            } catch (verifyErr) {
                // Paystack returns 404 if the transaction reference was never opened/found — safe to retry.
                // Any other error fails closed so we never orphan a potentially successful payment.
                if (verifyErr.response?.status !== 404) {
                    console.error(
                        'Failed checking existing Paystack reference:',
                        verifyErr.response?.data || verifyErr.message
                    );
                    return res.status(502).json({
                        message: 'Unable to verify previous payment status. Please try again shortly.'
                    });
                }
            }
        }

        
        const user = await User.findById(userId).select('email');

        if (!user || !user.email) {
            return res.status(400).json({
                message: 'Customer email not found'
            });
        }

      
        const reference = crypto.randomBytes(16).toString('hex');
        const configuredFrontendUrl = process.env.FRONTEND_URL
            ? process.env.FRONTEND_URL.replace(/\/+$/, '')
            : '';
        const trustedOrigins = new Set(
            [
                configuredFrontendUrl,
                'https://ecommerce-psi-teal.vercel.app',
                'http://localhost:3000'
            ].filter(Boolean)
        );
        const requestOrigin =
            typeof req.headers.origin === 'string'
                ? req.headers.origin.replace(/\/+$/, '')
                : '';
        const defaultFrontendUrl =
            configuredFrontendUrl ||
            (process.env.NODE_ENV === 'production' || process.env.RENDER
                ? 'https://ecommerce-psi-teal.vercel.app'
                : 'http://localhost:3000');
        const frontendUrl = trustedOrigins.has(requestOrigin)
            ? requestOrigin
            : defaultFrontendUrl;

        const response = await axios.post(
            'https://api.paystack.co/transaction/initialize',
            {
                email: user.email,
                amount: order.totalAmount,
                reference,
                callback_url: `${frontendUrl}/checkout/callback`,
                metadata: {
                    orderId: order._id.toString(),
                    userId: userId.toString()
                }
            },
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        // 8. Save the reference against the order
        order.paymentReference = reference;
        await order.save();

        // 9. Return the checkout details to the client
        return res.status(200).json({
            message: 'Payment initialized successfully',
            authorizationUrl: response.data.data.authorization_url,
            reference: response.data.data.reference
        });

    } catch (error) {
        console.error(
            'Payment initialization failed:',
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: 'Unable to initialize payment'
        });
    }
};


const verifyPayment = async (req, res) => {
    try {
        const { reference } = req.body;
        const userId = req.user._id;

        if (
            typeof reference !== 'string' ||
            !reference.trim()
        ) {
            return res.status(400).json({
                message: 'A valid payment reference is required'
            });
        }

        const order = await Order.findOne({
            paymentReference: reference,
            user: userId
        });

        if (!order) {
            return res.status(404).json({
                message: 'Order not found for this payment reference'
            });
        }


        if (order.paymentStatus === 'paid') {
            return res.status(200).json({
                message: 'Order has already been paid',
                paymentStatus: 'paid',
                orderId: order._id
            });
        }

        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
                },
                timeout: 10000
            }
        );

        const transaction = response.data?.data;

        if (!transaction) {
            return res.status(502).json({
                message: 'Invalid verification response from payment provider'
            });
        }

        if (
            transaction.status !== 'success' ||
            transaction.reference !== order.paymentReference ||
            transaction.amount !== order.totalAmount ||
            transaction.currency !== 'NGN'
        ) {
            return res.status(400).json({
                message: 'Payment could not be verified'
            });
        }

    
        if (order.status === 'cancelled') {
            return res.status(409).json({
                message: 'Payment succeeded, but this order is cancelled. Manual review is required.'
            });
        }

        order.paymentStatus = 'paid';
        await order.save();

        return res.status(200).json({
            message: 'Payment verified successfully',
            paymentStatus: order.paymentStatus,
            orderId: order._id
        });

    } catch (error) {
        console.error(
            'Payment verification failed:',
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: 'Unable to verify payment'
        });
    }
};


const paystackWebhook = async (req, res) => {
    try {
       
        const signature = req.headers['x-paystack-signature'];

        if (!signature || !Buffer.isBuffer(req.body)) {
            return res.status(400).json({
                message: 'Invalid webhook request'
            });
        }

        const hash = crypto
            .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
            .update(req.body)
            .digest('hex');

        // 3. Compare Paystack's signature with ours
        const receivedSignature = Buffer.from(signature, 'hex');
        const expectedSignature = Buffer.from(hash, 'hex');

        if (
            receivedSignature.length !== expectedSignature.length ||
            !crypto.timingSafeEqual(receivedSignature, expectedSignature)
        ) {
            return res.status(401).json({
                message: 'Invalid Paystack signature'
            });
        }

        // 4. Convert the original JSON payload into an object
        const event = JSON.parse(req.body.toString('utf8'));

        // 5. Only process successful payment events
        if (event.event !== 'charge.success') {
            return res.sendStatus(200);
        }

        const reference = event.data?.reference;

        if (!reference) {
            return res.status(400).json({
                message: 'Payment reference missing'
            });
        }

        // 6. Find the order associated with this reference
        const order = await Order.findOne({
            paymentReference: reference
        });

        if (!order) {
            console.error('Webhook received for unknown reference:', reference);

            return res.sendStatus(200);
        }

        // 7. Prevent duplicate payment processing
        if (order.paymentStatus === 'paid') {
            return res.sendStatus(200);
        }

        // 8. Verify the transaction directly with Paystack
        const response = await axios.get(
            `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
                },
                timeout: 10000
            }
        );

        const transaction = response.data?.data;

        // 9. Validate the transaction details
        if (
            !transaction ||
            transaction.status !== 'success' ||
            transaction.reference !== order.paymentReference ||
            transaction.amount !== order.totalAmount ||
            transaction.currency !== 'NGN'
        ) {
            console.error('Webhook transaction validation failed:', reference);

            return res.status(500).json({
                message: 'Transaction verification failed'
            });
        }

        // 10. Update the order
        order.paymentStatus = 'paid';
        await order.save();

        console.log('Payment confirmed through webhook:', reference);

        return res.sendStatus(200);

    } catch (error) {
        console.error(
            'Paystack webhook error:',
            error.response?.data || error.message
        );

        return res.status(500).json({
            message: 'Webhook processing failed'
        });
    }
};

module.exports = {
    initializePayment,
    verifyPayment,
    paystackWebhook
};