const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('../models/user.model')
const {successHandler, errorHandler} = require('../utils/responses')

const getAllUsers = async (req, res) => {
    
    try {
        const allUser = await userModel.getAllUsers()

        if (!allUser.rows || allUser.rows.length === 0){

            return errorHandler(
                res, 
                false, 
                404, 
                "Belum ada user terdaftar")}

        return successHandler(
            res, 
            true, 
            200, 
            "Menampilkan seluruh user", 
            allUser.rows)

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)}
}

const createCashier = async (req, res) => {
    try {
        const merchantName = req.user.merchantName

        const {fullName, email, role, password } = req.body

        if (!fullName || !email || !password) {
            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}
    
                const saltRounds = 12
                const hashedPassword = await bcrypt.hash(password, saltRounds)

        const createdCashier = await userModel.createCashier(
            fullName,  
            email,
            merchantName,
            role,
            hashedPassword)

        const createdCashierDetail = createdCashier.rows

        if (createdCashierDetail.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                400, 
                "Gagal membuat user")}

        return successHandler(
            res, 
            true, 
            201, 
            "User berhasil dibuat",
            createdCashierDetail)

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Inernal Server Error: ${error.message}`)}
}

const createUser = async (req, res) => {
    try {
        const {fullName, email, merchantName, role, password } = req.body

        if (!fullName || !email || !merchantName || !password) {
            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}
    
                const saltRounds = 12
                const hashedPassword = await bcrypt.hash(password, saltRounds)

        const merchant = await userModel.getMerchantByName(merchantName)    

        if (merchant.rowCount > 0) {
                return errorHandler(
                    res,
                    false,
                    404,
                    `Merchant sudah ada`
                )
        }

        const createdUser = await userModel.createUserMerchant(
            fullName,  
            email,
            merchantName,
            role,
            hashedPassword)
        
        console.log('data create:', createdUser)
        const createdUserDetail = createdUser.rows

        if (createdUser.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                400, 
                "Gagal membuat user")}

        return successHandler(
            res, 
            true, 
            201, 
            "User berhasil dibuat",
            createdUserDetail)

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Inernal Server Error: ${error.message}`)}
}

const updateUser = async (req, res) => {
    try {
        const {userId} = req.params
        const {fullName, email, umkm} = req.body 

        if (!fullName || !email || !umkm) {

            return errorHandler(
                res, 
                false, 
                400, 
                "Semua field wajib diisi")}
        
        const saltRounds = 12
        const hashedPassword = await bcrypt.hash(password, saltRounds)

        const updatedUser = await userModel.updateUser(userId, fullName, email, umkm)

        if (updatedUser.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "Gagal membuat user")}
        
        return successHandler(
            res, 
            true, 
            200, 
            "User berhasil diperbarui", 
            {userId, fullName, email, umkm})

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)}
}

const deleteUser = async (req, res) => {
    try {
        const {userId} = req.params

        const user = await userModel.getUserById(userId)

        if (!user || user.length === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "User tidak ditemukan")
        }
        
        const deletedUser = await userModel.deleteUser(userId)

        if (deletedUser.rowCount === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "User tidak ditemukan")}

        return successHandler(
            res, 
            true, 
            200, 
            "User berhasil dihapus", {user})

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)}
}

const getUserById = async (req, res) => {
    try {
        const {userId} = req.params

        const user = await userModel.getUserById(userId)

        if (!user || user.length === 0) {

            return errorHandler(
                res, 
                false, 
                404, 
                "User tidak ditemukan")}

        return successHandler(
            res, 
            true, 
            200, 
            "User berhasil ditemukan", 
            user)

    } catch (error) {

        return errorHandler(
            res, 
            false, 
            500, 
            `Internal Server Error: ${error.message}`)}
}

const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body

        if (!email || !password ) {
            return errorHandler(res, false, 400, "Email dan password wajib diisi")
        }

        const user = await userModel.getUserByEmail(email)

        if (!user || user.length === 0) {
            return errorHandler(res, false, 400, "Email atau password salah")
        }
        const foundUser = user.rows[0]

        const isMatch = await bcrypt.compare(password, foundUser.password)

        if (!isMatch) {
            return errorHandler(res, false, 401, "Password salah")
        }

        const token = jwt.sign(
            {userId: foundUser.user_id, email : foundUser.email, merchantName: foundUser.merchant_name, role: foundUser.role},
            process.env.JWT_SECRET,
            {expiresIn: process.env.JWT_EXPIRES_IN} 
        )

        return successHandler(
            res, 
            true, 
            200, 
            "Login berhasil",
            {
                token,
                user : {
                    userId : foundUser.user_id,
                    fullName : foundUser.fullname,
                    email : foundUser.email,
                    merchantName : foundUser.merchant_name,
                    role : foundUser.role
                }
            }
        )

    } catch (error) {
        return errorHandler(res, false, 500, `Internal server Error: ${error.message}`)

    }

}


const getMe = async (req, res) => {
    try {

    const userId = req.user.userId;

    const user = await userModel.getUserById(userId)
    if (!user) {
        return errorHandler(
            res,
            false,
            404,
            "User tidak ditemukan"
        );
        }
        

        return successHandler(
        res,
        true,
        200,
        "Data user login",
        user
        );

    } catch (error) {
        return errorHandler(
        res,
        false,
        500,
        `Internal Server Error: ${error.message}`
        );
    }
}


module.exports = {
    getAllUsers,
    createUser,
    createCashier,
    updateUser,
    deleteUser,
    getUserById,
    loginUser,
    getMe

}