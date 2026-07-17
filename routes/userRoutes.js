const express = require('express');
const router = express.Router();

// Get all users (will connect to DB later)
router.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Users route - Database connection pending',
        data: []
    });
});

// Get user by ID
router.get('/:id', (req, res) => {
    res.json({
        success: true,
        message: `User ${req.params.id} - Database connection pending`,
        data: null
    });
});

module.exports = router;