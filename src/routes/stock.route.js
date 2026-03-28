const express = require('express')
const router = express.Router()
const {verifyToken} = require('../middlewares/auth.middleware')
const {inputStock} = require('../controllers/stock.controller')

router.post('/stock', verifyToken, inputStock)

module.exports = router