const productModel = require('../models/product.model')
const {errorHandler, successHandler} = require('../utils/responses')

const getAllProduct = async (req, res) => {
    try {

        const merchantId = req.user.merchantId

        const allProducts = await productModel.getAllProduct(merchantId)

        if (!allProducts.rows || allProducts.rows.length === 0 ) {
            return errorHandler(
                res,
                false,
                404,
                "Belum ada product"
            )
        } return successHandler(
            res,
            true,
            200,
            "Menampilkan seluruh product",
            allProducts.rows
        )

    } catch (error) {
        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)        
    }
}

const createProduct = async (req, res) => {
    try {
        
        const merchantId = req.user.merchantId

        const {name, category, unit, purchase_price, sell_price, min_stock} = req.body

        if (!name || !category || !unit || !purchase_price || !sell_price || !min_stock ) {
            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}        

        const createdProduct = await productModel.createProduct(
            merchantId,
            name,  
            category,
            unit,
            purchase_price,
            sell_price,
            min_stock
            )

        if (createdProduct.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                400, 
                "Gagal membuat product")}
                
        return successHandler(
            res, 
            true, 
            201, 
            "Product berhasil dibuat", 
            createdProduct.rows)

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)
    }
}

const updateProduct = async (req, res) => {
    try {
        const {productId} = req.params

        const {name, category, unit, purchase_price, sell_price, min_stock, is_active} = req.body 

        if (!name || !category || !unit || !purchase_price || !sell_price || !min_stock || !is_active) {

            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}

        const updatedProduct = await productModel.updateProduct(productId, name, category, unit, purchase_price, sell_price, min_stock, is_active)

        if (updatedProduct.rowCount === 0) {
            return errorHandler(
                res, 
                false, 
                404, 
                "Gagal mengupdate product")
        }

        return successHandler(
            res, 
            true, 
            200, 
            "Product berhasil diperbarui", 
            updatedProduct.rows)        
        
    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)
    }
}

const deleteProduct = async (req, res) => {
    
    try {

        const {productId} = req.params

        const product = await productModel.getProductById(productId)

        const foundProduct = product.rows[0]

        if (!foundProduct || foundProduct.length === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "Product tidak ditemukan")
        }
        
        const deletedProduct = await productModel.deleteProduct(productId)

        if (deletedProduct.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "Product tidak ditemukan")}

        return successHandler(

            res, 
            true, 
            200, 
            "Product berhasil dihapus", 
            deletedProduct.rows)
            
    } catch (error) {

        return errorHandler(
        res, 
        false, 
        500, 
        `Internal Server Error: ${error.message}`)
    }
}

const getProductById = async (req, res) => {
    try {
        const {productId} = req.params

        const product = await productModel.getProductById(productId)

        if (!product.rows[0] || product.rows[0].length === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "Product tidak ditemukan")}

        return successHandler(
            res, 
            true, 
            200, 
            "Product berhasil ditemukan", 
            product.rows[0])

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)}
}

module.exports = {
    getAllProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductById
}