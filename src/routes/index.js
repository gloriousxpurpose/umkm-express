const router = require('express').Router()

const routes = [
    require('./user.route'),
    require('./product.route'),
    require('./sale.route'),
    require('./stock.route')

];

routes.forEach((route) => router.use(route))

module.exports = router