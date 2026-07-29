const Product=require('../models/Product.js');
const cloudinary=require('../config/cloudinary.js');


const getProducts= async (req,res)=>{
    try{
        const products=await Product.find({});
        const mappedProducts = products.map(product => {
            const p = product.toObject();
            p.imageUrl = p.imageUrl || p.imageURL;
            return p;
        });
        res.json(mappedProducts);
    }
    catch(error){
        res.status(500).json({ message: 'Server error'});
    }
};   


const getProductById = async (req, res)=>{
    try{
        const product= await Product.findById(req.params.id);
        if(product){
            const p = product.toObject();
            p.imageUrl = p.imageUrl || p.imageURL;
            res.json(p);
        }
        else{
            res.status(404).json({message: 'Product not found'});
        }
    }catch(error){
        res.status(500).json({ message: 'Server error'});

    }
};

const createProduct = async (req, res) => {
    try{
        const {name, description, price, category, stock}=req.body;
        let imageURL='';
        
        if(req.file){
            const result=await cloudinary.uploader.upload(req.file.path);
            console.log(result);
            imageURL=result.secure_url;
        }
        const product = new Product({
            name, 
            description,
            price,
            category,
            stock,
            imageURL,
            imageUrl: imageURL
        });
        const savedProduct = await product.save();
        res.status(201).json(savedProduct);
    }catch(error){
        console.error(error);
        res.status(500).json({ message:'Server error'});

    }      
};

const updateProduct = async (req, res) => {
    try{
        const {name, description, price, category, stock}=req.body;
        const product = await Product.findById(req.params.id);
        if(product){
            product.name=name || product.name;
            product.description=description || product.description;
            product.price=price || product.price;
            product.category=category || product.category;
            product.stock=stock || product.stock;
            if(req.file){
                const result = await cloudinary.uploader.upload(req.file.path);
                console.log(result)
                product.imageURL=result.secure_url;
                product.imageUrl=result.secure_url;
            }
            const updatedProduct = await product.save();
            res.json(updatedProduct);
        }
        else{
            res.status(404).json({message:'product not found'});

        }
    }catch(error){
        console.error(error);
        res.status(500).json({ message: 'Server error' });

    }
};


const deleteProduct = async (req, res) =>{
    try{
        const product=await Product.findById(req.params.id);
        if(product){
            await product.deleteOne();
            res.json({message:'Product deleted'})
        }
        else{
            res.status(404).json({message :'product not found'});
        }
                
    }catch(error){
        console.error(error);
        res.status(500).json({ message: 'Server error' });

    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
}