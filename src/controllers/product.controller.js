const productModel = require('../models/product.model')
const {errorHandler, successHandler} = require('../utils/responses')

const getAllProduct = async (req, res) => {
    try {

        const allProducts = await productModel.getAllProduct()

        if (!allProducts || allProducts.length === 0 ) {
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
            allProducts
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

        const {name, category, unit, purchase_price, sell_price, min_stock, is_active} = req.body

        if (!name || !category || !unit || !purchase_price || !sell_price || !min_stock || is_active === undefined) {
            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}        

        const createdProduct = await productModel.createProduct(
            name,  
            category,
            unit,
            purchase_price,
            sell_price,
            min_stock,
            is_active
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
            {name, category, unit, purchase_price, sell_price, min_stock, is_active})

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

        if (!name || !category || !unit || !purchase_price || !sell_price || !min_stock || is_active === undefined) {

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
            {productId, name, category, unit, purchase_price, sell_price, min_stock, is_active})        
        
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

        if (!product || product.length === 0) {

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
            {product})
            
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

        if (!product || product.length === 0) {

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
            product)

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