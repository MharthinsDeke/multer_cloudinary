const userModel = require ('../models/userModel');
 const cloudinary = require ('../config/cloudinary')
 const fs = require ('fs');

exports.createUser = async (req,res) => {
    try {
        //  extract required fields
        const { fullName, email, gender} = req.body;
        const file = req.file;
        // check if user already exists 
        const userExists = await userModel.findOne({email: email.toLowerCase()});
        if (userExists) {
            return res.status(400).json({
                message: 'User already registered'
            })
        }
        // upload the file to cloudinary
        const result = await cloudinary.uploader.upload(file.path);
        // Delete the local file after uploading to cloudinay
         fs.unlinkSync(req.file.path)
        
        const image = {
            url: result.secure_url,
            publicId: result.public_id
        }

        // Create an instancemof the user object
        const user = new userModel({
            fullName,
            gender,
            email: email.toLowerCase(),
            profilePicture: image
        });
        // save changes to database 
        await user.save();

        fs.unlinkSync(file.path)

        // send a success response 
        res.status(201).json({
            message: `User registered successfully`,
            data: user
        })
    } catch (error) {
       
        res.status(500).json({
            message: error.message
        })
    }
}
exports.deleteUser = async (req,res) => {
    try {
        const {id} = req.params.id;
        const user = await userModel.findByIdAndDelete(id);
        console.log('Users: ', user)
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        //  delete the user's image from cloudinary
        await cloudinary.uploader.destroy(user.profilePicture.publicId)
        // send success response
        res.status(200).json({
            message: 'User deleted Successfully'
        })
  
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.allUsers = async (req,res) => {
    try {
        const users = await userModel.find();

        res.status(200).json({
            message: `All users totalled: ${users.length}`,
            data: users
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
exports.getOneUser = async (req,res) => {
    try {
        const userId = req.params.id;
        const userExists = await userModel.findById(userId);
        if(!userExists) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        res.status(200).json({
            message:'User found',
            data: user
        })
        
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
}
exports.updateUser = async (req,res) => {
    try {
        const {fullName, email, gender} = req.body;
        const userId = req.params.id;
        const user = await userModel.findById(userId);
        if (!user) {
            return res.status(404).json({
                message:'User not found'
            })
        };
        const data = {
            fullName: fullName || user.fullName,
           email: email || user.email,
           gender: gender || user.gender,
            profilePicture: user.images
        };
        const oldFilePaths = user.images

        const imagePaths = req.file.map((element) => element.path)
        if (req.files && req.files[0]) {
             oldFilePaths.forEach((element) => {
                const fileCheck = fs.existsSync(element)
                if (fileCheck) {
                    fs.unlinkSync(element)
                }
             })
             data.images = imagePaths;
        }
        const updatedUser = await productModel.findByIdAndUpdate(userId, data, {new: true})

        res.status(200).json({
            message: '  User updated Succesfully',
            data: updatedUser
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}
exports.updateUserImage = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, email, gender } = req.body;

    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const data = {
      fullName: fullName || user.fullName,
      email: email || user.email,
      gender: gender || user.gender,
      images: user.images,
    };

    if (req.files && req.files.length > 0) {
      const imagePaths = req.files.map((file) => file.path);
      data.images = [...product.images, ...imagePaths];
    }

    // Update the product
    const updatedUser = await userModel.findByIdAndUpdate(id, data, {
      new: true,
    });

    res.status(200).json({
      message: "User updated",
      data: updatedUser,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};