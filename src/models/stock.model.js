const pool = require('../database/connection')
const { v4: uuidv4 } = require('uuid')

// const inputStock = async (purchaseOrder, userId, merchantName, items) => {
//     const client = await pool.connect()

//     try {

//         for (const item of items) {
            
//             const stockSql = `
//                 INSERT INTO stock_movements (id, product_id, type, source, quantity, reference, user_id, note, merchant_name)
//                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
//             `
//             const stockValues = [
//                 uuidv4(), 
//                 item.product_id, 
//                 'IN', 
//                 'PURCHASE', 
//                 item.quantity, 
//                 purchaseOrder,
//                 userId,
//                 `Pembelian ${purchaseOrder}`,
//                 merchantName
//             ]
//             const stockResult = await client.query(stockSql, stockValues)
//             return stockResult.rows[0]
//         }

//     } catch (error) {
//         throw error

//     } finally {
//         client.release()

//     }
// }

const generatePurchaseOrder = async () => {
    const year = new Date().getFullYear()
    const sql = `
        SELECT reference 
        FROM stock_movements 
        WHERE reference LIKE $1 
        ORDER BY reference DESC 
        LIMIT 1
    `
    const result = await pool.query(sql, [`PO-${year}-%`])
    
    if (result.rows.length === 0) {
        return `PO-${year}-001`
    }
    
    const lastPo = result.rows[0].reference
    const lastNumber = parseInt(lastPo.split('-')[2])
    const newNumber = (lastNumber + 1).toString().padStart(3, '0')
    
    return `PO-${year}-${newNumber}`
}

const listStock = () => 
    new Promise(() => {

    })

const inputStock = (purchaseOrder, userId, merchantName, items) =>
    new Promise((resolve, reject) => {

        for (const item of items) {
            
            const stockSql = `
                INSERT INTO stock_movements (id, product_id, type, source, quantity, reference, user_id, note, merchant_name)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
            `
            const stockValues = [
                uuidv4(), 
                item.product_id, 
                'IN', 
                'PURCHASE', 
                item.quantity, 
                purchaseOrder,
                userId,
                `Pembelian ${purchaseOrder}`,
                merchantName
            ]
            pool.query(stockSql, stockValues)
            .then(res => resolve(res))
            .catch(err => reject(err))
        }
    
    })

module.exports = {
    generatePurchaseOrder,
    inputStock

}