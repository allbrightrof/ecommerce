
const express = require('express');
const router = express.Router();
const {createProduct , getAllProducts , getProductById , updateProduct , deleteProduct} = require('../controller/productController');
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");


router.post('/' , protect , adminOnly , createProduct);
router.get('/' , getAllProducts);
router.get('/:id', getProductById);
router.put('/:id' , protect , adminOnly , updateProduct);
router.delete('/:id' , protect , adminOnly , deleteProduct);




module.exports = router;
