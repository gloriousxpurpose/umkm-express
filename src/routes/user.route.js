const router = require('express').Router()
const {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    loginUser,
    createCashier
} = require('../controllers/user.controller')
const {verifyToken} = require('../middlewares/auth.middleware')
const {authorizeRole} = require('../middlewares/role.middleware')

router.get('/user',verifyToken, getAllUsers) 
router.patch('/user/:userId',verifyToken, updateUser)
router.delete('/user/:userId',verifyToken, authorizeRole(['owner']), deleteUser)
router.get('/user/:userId',verifyToken, getUserById)

router.post('/login', loginUser)
router.post('/register', createUser)
router.post('/cashier', verifyToken, createCashier)

module.exports = router