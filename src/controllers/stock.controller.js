const stockModel = require('../models/stock.model')
const { errorHandler, successHandler } = require('../utils/responses')

const inputStock = async (req, res) => {
    try {

    const { items } = req.body

    const userId = req.user.userId
    const merchantName = req.user.merchantName

    const purchaseOrder = await stockModel.generatePurchaseOrder()

    if (!items || items.length === 0) {
        return errorHandler(
            res,
            false,
            400,
            "Items harus diisi"
        )
    }

    const validatedItems = []    

        for (const item of items) {
            // Validasi field item
            if (!item.product_id || !item.quantity) {
                return errorHandler(
                    res,
                    false,
                    400,
                    "Setiap item harus memiliki product_id dan quantity"
                )
            }

            // Validasi quantity > 0
            if (item.quantity <= 0) {
                return errorHandler(
                    res,
                    false,
                    400,
                    "Quantity harus lebih besar dari 0"
                )
            }

            validatedItems.push({
                product_id: item.product_id,
                quantity: item.quantity,

            })
        }
        
        const inputStock = await stockModel.inputStock(
            purchaseOrder,
            userId,
            merchantName,
            validatedItems
        )

        return successHandler(
            res,
            true,
            200,
            'Berhasil input stock',
            inputStock.rows
        )

    } catch (error) {
        return errorHandler(
            res,
            false,
            500,
            `Internal Server Error: ${error.message}`
        )
    }
}

module.exports = {
    inputStock
}