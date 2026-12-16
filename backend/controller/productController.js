const Product = require('../model/product');

const createProduct = async (req, res) => {

    const { name, description, price, image, category, stock } = req.body;

    try {
        const product = await Product.create({
            name,
            description,
            price,
            image,
            category,
            stock,
            user_id: req.user._id
        });

        res.status(201).json(product);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

const getAllProducts = async (req, res) => {
    try {
        let query = {};
// filter product  by category, price range, and search term
        if (req.query.category) {
            query.category = req.query.category;
        }
      if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};

    if (req.query.minPrice) {
       query.price.$gte = Number(req.query.minPrice) * 100;
    }

    if (req.query.maxPrice) {
         query.price.$lte = Number(req.query.maxPrice) * 100;
    }
}

    if(req.query.search){
        query.name = {
            $regex: req.query.search,
            $options: 'i'
        };
    }

   let sortOption = {};
   let page = Number(req.query.page) || 1;
   let limit = Number(req.query.limit) || 10;
   let skip = (page - 1) * limit;

   if(req.query.sort === 'newest') {
      sortOption = { createdAt: -1 };
   }
   if(req.query.sort === 'price_low'){
         sortOption = { price: 1 };
   }
   if(req.query.sort  === 'price_high') {
       sortOption = { price: -1 };
   }
   if(req.query.sort === 'rating_high') {
         sortOption = { rating: -1 };
   }
        const totalProducts = await Product.countDocuments(query);
        const totalPages = Math.ceil(totalProducts / limit);
        const products = await Product.find(query).sort(sortOption).skip(skip).limit(limit);

        res.status(200).json({
            products,
            totalProducts,
            totalPages,
            currentPage: page
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

const getProductById = async (req , res) => {
    const {id} = req.params;
    try{
        const singleProduct = await Product.findById(id);
        if(!singleProduct){
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(singleProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

const updateProduct = async (req , res) => {
    const {id} = req.params;
    const {name , description , price , image , category , stock} = req.body;
    try{
        const updatedProduct = await Product.findByIdAndUpdate(id, {name , description , price , image , category , stock}, { new: true });
        if(!updatedProduct){
            return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

const deleteProduct = async (req , res) => {
    const {id} = req.params;
    try{
        const deletedProduct = await Product.findByIdAndDelete(id);
        if(!deletedProduct){
           return res.status(404).json({ message: 'Product not found' });
        }
        res.status(200).json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
}

module.exports = {createProduct , getAllProducts , getProductById , updateProduct , deleteProduct};