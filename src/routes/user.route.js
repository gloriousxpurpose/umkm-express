const router = require('express').Router()
const {
    getAllUsers,
    createUser,
    updateUser,
    deleteUser,
    getUserById,
    loginUser
} = require('../controllers/user.controller')
const {verifyToken} = require('../middlewares/auth.middleware')
const {authorizeRole} = require('../middlewares/role.middleware')

router.get('/user',verifyToken, getAllUsers) 
router.put('/user/:userId',verifyToken, updateUser)
router.delete('/user/:userId',verifyToken, authorizeRole(['owner']), deleteUser)
router.get('/user/:userId',verifyToken, getUserById)

router.post('/login', loginUser)
router.post('/register', createUser)

module.exports = router