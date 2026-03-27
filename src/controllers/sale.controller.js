const saleModel = require('../models/sale.model')
const { errorHandler, successHandler } = require('../utils/responses')

const createSale = async (req, res) => {
    try {
        const { payment_method, paid_amount, items } = req.body

        const userId = req.user.userId // dari JWT token
        const merchantName = req.user.merchantName

        // Validasi input
        if (!payment_method || !paid_amount || !items || items.length === 0) {
            return errorHandler(
                res,
                false,
                400,
                "Payment method, paid amount, dan items wajib diisi"
            )
        }

        // Validasi payment method
        const validPaymentMethods = ['CASH', 'QRIS', 'TRANSFER']
        if (!validPaymentMethods.includes(payment_method.toUpperCase())) {
            return errorHandler(
                res,
                false,
                400,
                "Payment method harus CASH, QRIS, atau TRANSFER"
            )
        }

        // Step 0: Validasi setiap item
        let totalAmount = 0
        const validatedItems = []

        for (const item of items) {
            // Validasi field item
            if (!item.product_id || !item.sell_price || !item.quantity) {
                return errorHandler(
                    res,
                    false,
                    400,
                    "Setiap item harus memiliki product_id, price, dan quantity"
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

            // Cek produk ada dan stok cukup
            const product = await saleModel.checkProductStock(item.product_id)

            if (!product) {
                return errorHandler(
                    res,
                    false,
                    404,
                    `Produk dengan ID ${item.product_id} tidak ditemukan atau tidak aktif`
                )
            }

            if (product.current_stock < item.quantity) {
                return errorHandler(
                    res,
                    false,
                    400,
                    `Stok produk ${product.name} tidak cukup. Stok tersedia: ${product.current_stock}`
                )
            }

            // Hitung subtotal
            const subtotal = item.sell_price * item.quantity
            totalAmount += subtotal

            validatedItems.push({
                product_id: item.product_id,
                sell_price: item.sell_price,
                quantity: item.quantity,
                purchase_price : item.purchase_price

            })
        }

        // Validasi paid_amount
        if (paid_amount < totalAmount) {
            return errorHandler(
                res,
                false,
                400,
                `Jumlah bayar tidak cukup. Total: ${totalAmount}, Dibayar: ${paid_amount}`
            )
        }

        // Hitung kembalian
        const changeAmount = paid_amount - totalAmount

        // Proses transaksi (dengan transaction)
        const sale = await saleModel.createSale(
            userId,
            payment_method.toUpperCase(),
            totalAmount,
            paid_amount,
            changeAmount,
            validatedItems,
            merchantName
        )

        return successHandler(
            res,
            true,
            201,
            "Transaksi penjualan berhasil",
            {
                invoice_no: sale.invoice_no,
                total_amount: totalAmount,
                paid_amount: paid_amount,
                change_amount: changeAmount,
                status: sale.status
            }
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

const getAllSales = async (req, res) => {
    try {
        const merchantName = req.user.merchantName

        const allSales = await saleModel.getAllSales(merchantName)

        if (!allSales || allSales.length === 0) {
            return errorHandler(
                res,
                false,
                404,
                "Belum ada data penjualan"
            )
        }

        return successHandler(
            res,
            true,
            200,
            "Menampilkan seluruh data penjualan",
            allSales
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

const getSaleById = async (req, res) => {
    try {
        const { saleId } = req.params

        const merchantName = req.user.merchantName

        const sale = await saleModel.getSaleById(merchantName ,saleId)

        if (!sale) {
            return errorHandler(
                res,
                false,
                404,
                "Data penjualan tidak ditemukan"
            )
        }

        // Ambil detail items
        const items = await saleModel.getSaleItems(merchantName ,saleId)

        return successHandler(
            res,
            true,
            200,
            "Data penjualan berhasil ditemukan",
            {
                ...sale,
                items: items
            }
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

const cancelSale = async (req, res) => {
  try {

    const { invoiceNo, items } = req.body

    const {saleId} = req.params
    const userId = req.user.userId
    const merchantName = req.user.merchantName

        if (!invoiceNo || !items || items.length === 0) {
            return errorHandler(
                res,
                false,
                400,
                "Invoice dan items wajib diisi"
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

            // Cek produk ada dan stok cukup
            const product = await saleModel.checkProductStock(item.product_id)

            if (!product) {
                return errorHandler(
                    res,
                    false,
                    404,
                    `Produk dengan ID ${item.product_id} tidak ditemukan atau tidak aktif`
                )
            }

            validatedItems.push({
                product_id: item.product_id,
                quantity: item.quantity,

            })
        }

    const cancelSale = await saleModel.cancelSale(
        saleId,
        invoiceNo,
        userId,
        merchantName,
        validatedItems
    )
    
    return successHandler(
        res, 
        true, 
        200, 
        'Transaksi berhasil dibatalkan',
        {
            invoice_no : invoiceNo,
            status : cancelSale.status
        }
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
    createSale,
    cancelSale,
    getAllSales,
    getSaleById
}