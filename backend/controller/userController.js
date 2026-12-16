const User = require("../model/user");
const bcrypt = require('bcryptjs');
const createToken = require("../utils/jwt");


const signupUser = async (req , res) => {
    try{
        const {name , email , password} = req.body;
        const user = await User.signup(name , email , password);
        const token = createToken(user._id);
        res.status(201).json({id : user._id, name : user.name, email : user.email, token});
    } catch(error) {
        console.log('Error in signupUser:' , error);
        res.status(400).json({error : error.message});
    }
}

const LoginUser = async (req , res) => {
    try{
      const {email , password} = req.body;
      const user = await User.login(email , password);
      const token = createToken(user._id);
      res.status(200).json({id : user._id, email : user.email, token});
    } catch(error) {
      console.log('Error in when trying to Login user:' , error);
      res.status(400).json({error: error.message});
    }
}


module.exports = {signupUser , LoginUser};