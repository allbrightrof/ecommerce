
const express = require('express');
const router = express.Router();

const {
    addToCart,
    getCartItems,
    updateCartItem,
    removeCartItem,
    clearCart
} = require('../controller/cartController');

router.post('/' , addToCart);
router.get('/:cartId' , getCartItems);
router.put('/:cartId/:productId' , updateCartItem);
router.delete('/:cartId/:productId' , removeCartItem);
router.delete('/:cartId' , clearCart);

module.exports = router;                                