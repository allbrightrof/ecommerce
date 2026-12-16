const express = require('express');
const router = express.Router();
const {signupUser , LoginUser} = require('../controller/userController');


router.post('/signup' , signupUser);
router.post('/login' , LoginUser);




module.exports = router;