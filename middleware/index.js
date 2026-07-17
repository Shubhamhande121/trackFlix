const authMiddleware = require('./authmiddleware');
const errorMiddleware = require('./errormiddleware');
const notFoundMiddleware = require('./notfoundmiddleware');

module.exports = {
    authMiddleware,
    errorMiddleware,
    notFoundMiddleware
};