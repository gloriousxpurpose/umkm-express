const pool = require('../database/connection')
const { v4: uuidv4 } = require('uuid')

const generateInvoiceNo = async () => {
    const year = new Date().getFullYear()
    const sql = `
        SELECT invoice_no 
        FROM sales 
        WHERE invoice_no LIKE $1 
        ORDER BY invoice_no DESC 
        LIMIT 1
    `
    const result = await pool.query(sql, [`INV-${year}-%`])
    
    if (result.rows.length === 0) {
        return `INV-${year}-001`
    }
    
    const lastInvoice = result.rows[0].invoice_no
    const lastNumber = parseInt(lastInvoice.split('-')[2])
    const newNumber = (lastNumber + 1).toString().padStart(3, '0')
    
    return `INV-${year}-${newNumber}`
}

const checkProductStock = async (productId) => {
    const sql = `SELECT product_id, name, sell_price FROM products WHERE product_id = $1 AND is_active = true`
    const result = await pool.query(sql, [productId])
    
    if (result.rows.length === 0) {
        return null
    }
    
    // Hitung stok dari stock_movements
    const stockSql = `
        SELECT COALESCE(SUM(
            CASE 
                WHEN type = 'IN' THEN quantity 
                WHEN type = 'OUT' THEN -quantity 
            END
        ), 0) as current_stock
        FROM stock_movements 
        WHERE product_id = $1
    `
    const stockResult = await pool.query(stockSql, [productId])
    
    return {
        ...result.rows[0],
        current_stock: parseInt(stockResult.rows[0].current_stock)
    }
}

const createSale = async (userId, paymentMethod, totalAmount, paidAmount, changeAmount, items, merchantName) => {
    const client = await pool.connect()
    
    try {
        await client.query('BEGIN')
        
        const invoiceNo = await generateInvoiceNo()
        const saleId = uuidv4()
        
        // Step 1: Insert ke sales (HEADER)
        const saleSql = `
            INSERT INTO sales (id, invoice_no, user_id, payment_method, total_amount, paid_amount, change_amount, status, merchant_name)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            RETURNING *
        `
        const saleValues = [saleId, invoiceNo, userId, paymentMethod, totalAmount, paidAmount, changeAmount, 'PAID', merchantName]
        const saleResult = await client.query(saleSql, saleValues)
        
        // Step 2: Insert ke sales_items (DETAIL)
        for (const item of items) {
            const itemSql = `
                INSERT INTO sales_items (id, sale_id, product_id, sell_price, quantity, subtotal, purchase_price, merchant_name)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
            `
            const subtotal = item.sell_price * item.quantity
            const itemValues = [uuidv4(), saleId, item.product_id, item.sell_price, item.quantity, subtotal, item.purchase_price, merchantName]
            await client.query(itemSql, itemValues)
            
            // Step 3: Insert ke stock_movements (STOK KELUAR)
            const stockSql = `
                INSERT INTO stock_movements (id, product_id, type, source, quantity, reference, user_id, note, merchant_name)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `
            const stockValues = [
                uuidv4(), 
                item.product_id, 
                'OUT', 
                'SALE', 
                item.quantity, 
                invoiceNo,
                userId,
                `Penjualan ${invoiceNo}`,
                merchantName
            ]
            await client.query(stockSql, stockValues)
        }
        
        await client.query('COMMIT')
        return saleResult.rows[0]
        
    } catch (error) {
        await client.query('ROLLBACK')
        throw error
    } finally {
        client.release()
    }
}

const cancelSale = async (saleId, invoiceNo, userId, merchantName, items ) => {
    const client = await pool.connect()

    try {

        await client.query('BEGIN')

        const itemSql = `SELECT product_id, quantity FROM sales_items WHERE sale_id = $1`
        const itemValues = [saleId]

        await client.query(itemSql, itemValues)

        for (const item of items) {
            const stockSql = `
                INSERT INTO stock_movements (id, product_id, type, source, quantity, reference, user_id, note, merchant_name)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
            `
            const stockValues = [
                uuidv4(), 
                item.product_id, 
                'IN', 
                'CANCEL SALE', 
                item.quantity, 
                invoiceNo,
                userId,
                `Pembatalan ${invoiceNo}`,
                merchantName
            ]
            await client.query(stockSql, stockValues)

        }

        const saleSql = `UPDATE sales SET status = 'CANCELLED' WHERE id = $1 RETURNING status`
        const saleValues = [saleId]
        const saleResult = await client.query(saleSql, saleValues)

        await client.query('COMMIT')
        return saleResult.rows[0]

    } catch (error) {
        await client.query('ROLLBACK')
        throw error

    } finally {
        client.release()        
    }
}

const getAllSales = (merchantName) =>
    new Promise((resolve, reject) => {
        const sql = `
            SELECT s.*, u.fullname as cashier_name
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.user_id
            WHERE s.merchant_name = $1
            ORDER BY s.created_at DESC
        `
        const values = [merchantName]
        pool.query(sql, values)
            .then(res => resolve(res.rows))
            .catch(err => reject(err))
    })

const getSaleById = (merchantName ,saleId) =>
    new Promise((resolve, reject) => {
        const sql = `
            SELECT s.*, u.fullname as cashier_name
            FROM sales s
            LEFT JOIN users u ON s.user_id = u.user_id
            WHERE s.merchant_name = $1 and s.id = $2
        `
        pool.query(sql, [merchantName ,saleId])
            .then(res => resolve(res.rows[0]))
            .catch(err => reject(err))
    })

const getSaleItems = (merchantName ,saleId) =>
    new Promise((resolve, reject) => {
        const sql = `
            SELECT si.*, p.name as product_name
            FROM sales_items si
            LEFT JOIN products p ON si.product_id = p.product_id
            WHERE si.merchant_name=$1 and si.sale_id = $2
        `
        pool.query(sql, [merchantName ,saleId])
            .then(res => resolve(res.rows))
            .catch(err => reject(err))
    })

module.exports = {
    createSale,
    cancelSale,
    checkProductStock,
    getAllSales,
    getSaleById,
    getSaleItems
}