const router = require ('express').Router()

const { getOneProduct } = require('../controllers/productController');
const { createUser, deleteUser, allUsers, updateUser } = require('../controllers/userController');
const upload = require ('../middelware/multer');

router.post('/user', upload.single('image'), createUser);


router.delete('/user/:id', deleteUser);

router.get('/user', allUsers);
router.get('/user/:id', getOneProduct);
router.patch('/user/:id', upload.single('image'), updateUser)



module.exports = router