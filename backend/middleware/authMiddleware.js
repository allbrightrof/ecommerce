const jwt = require('jsonwebtoken');
const  User =  require('../model/user');

const protect = async (req , res , next) => {
    const {authorization} = req.headers;
    if(!authorization || !authorization.startsWith('Bearer')){
      return res.status(401).json({message : "Authorization token not found"});
    }
    const token = authorization.split(' ')[1];
    try{
      
const verified = jwt.verify(token, process.env.JWT_SECRET);

const user = await User.findById(verified.id)
    .select("_id role");

if (!user) {
    return res.status(401).json({
        message: "User no longer exists. Please log in again."
    });
}
          
req.user = user;

next();

    } catch(error){
       return res.status(401).json({error: 'Request is not authorized'});
    }
}


module.exports =  protect;
