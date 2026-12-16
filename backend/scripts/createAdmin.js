require("dotenv").config();

const mongoose = require('mongoose');
const bcrypt  = require('bcryptjs')
const User = require('../model/user');

const createAdmin = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_URL);

        const existingAdmin = await User.findOne({ email: process.env.ADMIN_EMAIL, role: "admin"});
      
        if(existingAdmin) {
            throw Error("Admin user already exists");
        }

        const salt = await bcrypt.genSalt(12);
        const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD , salt);
        const admin = await User.create({
            name: "store Admin",
            email: process.env.ADMIN_EMAIL,
            password: hash,
            role: "admin",
        });

        console.log("Admin created sucessfully", admin.email);

        await mongoose.connection.close();
    } catch(error) {
                console.log(error.message);
                await mongoose.connection.close();
    }
};


createAdmin();