const pool = require('../database/connection')
const { v4: uuidv4 } = require('uuid')

const getAllProduct = (merchantId) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT product_id, name, category, unit, purchase_price, sell_price, min_stock, is_active 
                    FROM products where merchant_id = $1`
        const values = [merchantId]  
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const createProduct = (merchantId, name, category, unit, purchase_price, sell_price, min_stock) =>
    new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO products (product_id, merchant_id, name, category, unit, purchase_price, sell_price, min_stock)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`
        const values = [uuidv4(), merchantId, name, category, unit, purchase_price, sell_price, min_stock]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const updateProduct = (productId, name, category, unit, purchase_price, sell_price, min_stock, is_active) =>
    new Promise((resolve, reject) => {
        const sql = `
            UPDATE products
            SET name = $1, category = $2, unit = $3, purchase_price = $4, sell_price = $5, min_stock = $6, is_active = $7
            WHERE product_id = $8 RETURNING *
        `
        const values = [name, category, unit, purchase_price, sell_price, min_stock, is_active, productId]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const deleteProduct = (productId) =>
    new Promise((resolve, reject) => {
        const sql = `DELETE FROM products WHERE product_id = $1 RETURNING *`
        pool.query(sql, [productId])
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const getProductById = (productId) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT product_id, name, category, unit, purchase_price, sell_price, min_stock, is_active FROM products WHERE product_id = $1`
        pool.query(sql, [productId])
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

module.exports = {
    getAllProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductById
}