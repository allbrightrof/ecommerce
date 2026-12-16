const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required:[true, 'Product name is required']
    },
    description:{
        type: String,
        required:[true, 'Product description is required'],
        trim: true
    },
    price:{
        type: Number,
       required: [true, 'Product price is required.'],
       min: [0, 'Price cannot be negative.'],
       set: v => Math.round(v * 100),
       get: v => (v / 100).toFixed(2)
    },
   image: {
    type : String,
    required: true
   },
   category: {
    type: String,
    required: [true, 'Product category is required.'],
    trim: true
   },
   stock: {
    type: Number,
    required: [true, 'Stock quantity is required.'],
    min: [0, 'Stock cannot be negative.'],
    default: 0
  }, 
  rating: {
    type: Number,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot be more than 5'],
    default: 0
},
  user_id: {
    type:  mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },

}, {
  timestamps: true, 
  toJSON: { getters: true },
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;