const mongoose = require('mongoose');

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description:{
        type:String,
        required:true
    },
    price:{
        type:Number,
        required:true
    },
    category:{
        type:String,
        required:true
    },
    stock:{
        type:Number,
        required:true
    },
    imageURL:{type:String},
    imageUrl:{type:String},
    createdAt:{
        type:Date,
        default: Date.now,
    },
    rating:{
        type:Number,
        default:0
    },
    numReviews:{
        type:Number,
        default:0
    }
});
const Product=mongoose.model('Product', ProductSchema);

module.exports = Product;