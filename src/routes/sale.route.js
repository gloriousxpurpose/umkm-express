const express = require('express')
const router = express.Router()
const {
    createSale,
    cancelSale,
    getAllSales,
    getSaleById
} = require('../controllers/sale.controller')
const {verifyToken} = require('../middlewares/auth.middleware')

router.get('/sale', verifyToken, getAllSales) 
router.post('/sale', verifyToken, createSale)
router.patch('/sale/:saleId', verifyToken, cancelSale)
router.get('/sale/:saleId', verifyToken, getSaleById)

module.exports = router