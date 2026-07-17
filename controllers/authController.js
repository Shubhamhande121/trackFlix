const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {

        console.log("🚀 Register API called");

        const { name, mobile, email, password, place } = req.body;

        console.log("📥 Request Body:", req.body);

        // Validate all required fields
        if (!name || !mobile || !email || !password || !place) {
            console.log("❌ Validation failed");

            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        console.log("✅ Validation passed");
        console.log("🔍 Checking email...");

        // Check if email already exists
        db.query(
            "SELECT * FROM flut_user WHERE email = ?",
            [email],
            async (err, result) => {

                if (err) {
                    console.log("❌ SELECT Error:", err);

                    return res.status(500).json({
                        success: false,
                        message: err.message
                    });
                }

                console.log("📧 Email check result:", result);

                if (result.length > 0) {
                    console.log("❌ Email already exists");

                    return res.status(400).json({
                        success: false,
                        message: "Email already exists"
                    });
                }

                console.log("✅ Email available");
                console.log("🔐 Hashing password...");

                const hashedPassword = await bcrypt.hash(password, 10);

                console.log("✅ Password hashed");
                console.log("💾 Inserting user...");

                db.query(
                    `INSERT INTO flut_user
                    (name, mobile, email, password, place)
                    VALUES (?, ?, ?, ?, ?)`,
                    [name, mobile, email, hashedPassword, place],
                    (err, result) => {

                        if (err) {
                            console.log("❌ INSERT Error:", err);

                            return res.status(500).json({
                                success: false,
                                message: err.message
                            });
                        }

                        console.log("✅ User inserted successfully");
                        console.log("📌 Insert Result:", result);

                        return res.status(201).json({
                            success: true,
                            message: "User registered successfully",
                            userId: result.insertId
                        });
                    }
                );
            }
        );

    } catch (error) {

        console.log("❌ Catch Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

exports.login = async (req, res) => {
    try {

        console.log("🚀 Login API called");

        const { email, password } = req.body;

        console.log("📥 Login Data:", req.body);


        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }


        // Find user by email
        db.query(
            "SELECT * FROM flut_user WHERE email = ?",
            [email],
            async (err, result) => {

                if (err) {
                    console.log("❌ Database Error:", err);

                    return res.status(500).json({
                        success: false,
                        message: err.message
                    });
                }


                // User not found
                if (result.length === 0) {

                    return res.status(404).json({
                        success: false,
                        message: "User not found"
                    });

                }


                const user = result[0];


                // Compare password
                const isPasswordMatch = await bcrypt.compare(
                    password,
                    user.password
                );


                if (!isPasswordMatch) {

                    return res.status(401).json({
                        success: false,
                        message: "Invalid password"
                    });

                }


                // Create JWT token
                const token = jwt.sign(
                    {
                        id: user.id,
                        email: user.email
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "7d"
                    }
                );


                return res.status(200).json({
                    success: true,
                    message: "Login successful",
                    token: token,
                    user: {
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        mobile: user.mobile,
                        place: user.place
                    }
                });


            }
        );


    } catch (error) {

        console.log("❌ Login Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });

    }
};