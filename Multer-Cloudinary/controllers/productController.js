const productModel = require ('../models/productModel');
const cloudinary = require ('../config/cloudinary');
const fs = require ('fs')


exports.addProduct = async (req,res) => {
    try {
        const {name , description, price} = req.body;
        const files = req.files
        const imageDetails = [];

        for (const image of files) {
          const result = await cloudinary.uploader.upload(image.path);
          const fileInfo = {
            url: result.secure_url,
            publicId: result.public_id
          }
          imageDetails.push(fileInfo);
         fs.unlinkSync(image.path)
        }
     
        const product = new productModel({
            name,
            description,
            price,
            images
        })
        await product.save();
           //  Send success response 
        res.status(201).json({
            message: `Product added successfully`,
            data: product
        })
        
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};
exports.allProducts = async (req,res) => {
    try {
        const products = await productModel.find();

        res.status(200).json({
            message: `All Products totalled: ${products.length}`,
            data: products
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.deleteProduct = async (req,res) => {
    try {
        const {id} = req.params.id;
        const product = await productModel.findByIdAndDelete(id);
        console.log('Products: ', product)
        if (!product) {
            return res.status(404).json({
                message: 'Product not found'
            })
        }
        //  delete the product image from cloudinary
        await cloudinary.uploader.destroy(product.images.publicId)
        // send success response
        res.status(200).json({
            message: 'Product deleted Successfully'
        })
  
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
exports.getOneProduct = async (req,res) => {
    try {
        const productId = req.params.id;
        const product = await productModel.findById(productId);
        if(!product) {
            return res.status(404).json({
                message: 'Product not found'
            })
        }
        res.status(200).json({
            message:'Product found',
            data: product
        })
        
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
}
exports.updateProduct = async (req,res) => {
    try {
        const {productName, description,price} = req.body;
        const productId = req.params.id;
        const product = await productModel.findById(productId);
        if (!product) {
            return res.status(404).json({
                message:'Product not found'
            })
        };
        const data = {
            name: name || product.name,
            description: description || product.description,
            price: price || product.price,
            images: product.images
        };
        const oldFilePaths = product.images

        const imagePaths = req.files.map((element) => element.path)
        if (req.files && req.files[0]) {
             oldFilePaths.forEach((element) => {
                const fileCheck = fs.existsSync(element)
                if (fileCheck) {
                    fs.unlinkSync(element)
                }
             })
             data.images = imagePaths;
        }
        const updatedProduct = await productModel.findByIdAndUpdate(productId, data, {new: true})

        res.status(200).json({
            message: 'Product updated Succesfully',
            data: updatedProduct
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
exports.updateProductImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description,price } = req.body;

    const product = await productmodel.findById(id);
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const data = {
      name: name || product.name,
      description: description || product.description,
      price: price || product.price,
      images: product.images,
    };

    if (req.files && req.files.length > 0) {
      const imagePaths = req.files.map((file) => file.path);
      data.images = [...product.images, ...imagePaths];
    }

    // Update the product
    const updatedProduct = await productmodel.findByIdAndUpdate(id, data, {
      new: true,
    });

    res.status(200).json({
      message: "Product updated",
      data: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};