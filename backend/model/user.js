const mongoose  = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const userSchema =  new mongoose.Schema(
      {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["customer", "admin"],
      default: "customer",
    },
  },
  {
    timestamps: true,
  }
);



userSchema.statics.signup = async function (name , email , password) {
          if(!name || !email || !password) {
            throw Error('All  fields must be filled');
          }
          if(!validator.isLength(name ,  {min : 2 , max : 10})){
            throw Error('Your name must be a minimum of two and a maximum of 10');
          }
          if(!validator.isEmail(email)){
            throw Error('Your email format is not valid');
          }
          if(!validator.isStrongPassword(password)){
            throw Error('password is not strong enough');
          }
          const checkRegistered = await this.findOne({email});
          if(checkRegistered){
            throw Error('User Already Exist');
          }
          const salt = await bcrypt.genSalt(10);
          const hash = await bcrypt.hash(password , salt);
          const user =  await this.create({name , email , password : hash});
          return user; 
    }

    userSchema.statics.login = async function(email , password) {
      if (!email || !password) {
        throw Error('All fields must be filled');
      }
      if (!validator.isEmail(email)) {
        throw Error('Your email format is not valid');
      }
      const doesHeExist = await this.findOne({email});
      if(!doesHeExist){
        throw Error('User does not seems to exist');
      }
      const isMatch = await bcrypt.compare(password , doesHeExist.password);
      if(!isMatch) {
        throw Error('Incorrect password');
      }
      return doesHeExist;
    }


const User = mongoose.model("User", userSchema);

module.exports = User;