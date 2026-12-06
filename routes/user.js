const express = require('express');
const crypto = require('crypto');
const router = express.Router();

// Registers a user
router.post('/register', async (req, res) => {
    const { username, password, usertype } = req.body;
    const users = req.app.locals.db.collection("users");
    
    try {
        // Check to see if they already have q username
        const existingUser = await users.findOne({ username: username });
        if (existingUser) {
            return res.json({ success: false, error: "Username already taken." });
        }

        // Hash the password from class
        const hash = crypto.createHash('sha256');
        const hashedPass = hash.update(password).digest('hex');

        // Put into MongoDB
        await users.insertOne({
            username: username,
            password: hashedPass,
            usertype: usertype || 'customer'
        });

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, error: "Database error." });
    }
});

// Login 
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const users = req.app.locals.db.collection("users");

    try {
        // Compares password to database
        const hash = crypto.createHash('sha256');
        const hashedPass = hash.update(password).digest('hex');

        // Finds matching user
        const user = await users.findOne({ username: username, password: hashedPass });

        if (user) {
            res.json({ success: true, username: user.username, usertype: user.usertype });
        } else {
            res.json({ success: false, error: "Incorrect username or password." });
        }
    } catch (err) {
        res.status(500).json({ success: false, error: "Database error." });
    }
});

module.exports = router;