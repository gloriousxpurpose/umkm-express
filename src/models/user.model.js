const pool = require('../database/connection')
const { v4: uuidv4 } = require('uuid')

const getAllUsers = () =>
    new Promise((resolve, reject) => {
        const sql = 'SELECT user_id, fullname, email, umkm, role FROM users'
        pool.query(sql)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const createCashier = (fullName, email, merchantName, role = 'cashier', password) =>
    new Promise((resolve, reject) => {
        const sql = `
            INSERT INTO users (user_id, fullname, email, merchant_name, role, password)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, fullname, email, merchant_name, role
        `
        const values = [uuidv4(), fullName, email, merchantName, role, password]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const createUserMerchant = async (fullName, email, merchantName, role = 'owner', password) =>
{
     try {
        await pool.query('BEGIN')
        const merchantSql = `INSERT INTO merchants (merchant_id, merchant_name) VALUES ($1, $2) RETURNING *`
        const merchantValues = [uuidv4(), merchantName]

        await pool.query(merchantSql, merchantValues)
        
        const userSql = `
            INSERT INTO users (user_id, fullname, email, merchant_name, role, password)
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING user_id, fullname, email, merchant_name, role
        `
        const userValues = [uuidv4(), fullName, email, merchantName, role, password]
        const userRes = await pool.query(userSql, userValues)

        await pool.query('COMMIT')

        return userRes

        } catch (err) {
            await pool.query('ROLLBACK')
        }      
}

const updateUser = (userId, fullName, email) =>
    new Promise((resolve, reject) => {
        const sql = `
            UPDATE users
            SET fullname = $1, email = $2
            WHERE user_id = $3 RETURNING fullname, email
        `
        const values = [fullName, email, userId]

        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const updatePassword = (userId, password) =>
    new Promise((resolve, reject) => {
        const sql = `
            UPDATE users
            SET password = $1
            WHERE user_id = $2 
        `
        const values = [password, userId]

        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const deleteUser = (userId) =>
    new Promise((resolve, reject) => {
        const sql = `DELETE FROM users WHERE user_id = $1 RETURNING user_id, fullname, email, merchant_id, role `
        const values = [userId]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

const getUserById = (userId) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT user_id, fullname, email, merchant_id, role FROM users WHERE user_id = $1`
        const values = [userId]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })
    
const getMerchantByName = (merchantName) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT merchant_id, merchant_name FROM merchants WHERE merchant_name = $1`
        const values = [merchantName]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })
    

const getUserByEmail = (email) =>
    new Promise((resolve, reject) => {
        const sql = `SELECT * FROM users WHERE email = $1`
        const values = [email]
        pool.query(sql, values)
            .then(res => resolve(res))
            .catch(err => reject(err))
    })

module.exports = {
    getAllUsers,
    updateUser,
    deleteUser,
    getUserById,
    getUserByEmail,
    createUserMerchant,
    createCashier,
    getMerchantByName
}