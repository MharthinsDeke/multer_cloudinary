const { addProduct, allProducts, deleteProduct, updateProduct, getOneProduct } = require('../controllers/productController');
const upload = require ('../middelware/multer');
const express = require ('express')
const router = express.Router()

router.post('/product', upload.array('images', 5), addProduct );
router.get('/product', allProducts );
router.get('/product/:id', getOneProduct )
router.delete('/product/:id', deleteProduct  );
router.patch('/product/:id', upload.array('images', 4), updateProduct)

module.exports = router;