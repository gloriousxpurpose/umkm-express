const express = require('express')
const router = express.Router()
const {
    getAllProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductById
} = require('../controllers/product.controller')
const {verifyToken} = require('../middlewares/auth.middleware')

router.get('/product', verifyToken, getAllProduct) 
router.post('/product', verifyToken, createProduct)
router.patch('/product/:productId', verifyToken, updateProduct)
router.delete('/product/:productId', verifyToken, deleteProduct)
router.get('/product/:productId', verifyToken, getProductById)

module.exports = router