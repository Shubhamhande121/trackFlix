const db = require("../config/db");
const jwt = require("jsonwebtoken");   
const bcrypt = require("bcrypt");      

// ============================================
// 1. REGISTER VENDOR
// ============================================
exports.registerVendor = async (req, res) => {
    try {
        console.log("🚀 Vendor Register API called");
        
        const {
            name,
            vendorCompany,
            contactPerson,
            contactPersonPhone,
            email,
            phone,
            gst,
            pan,
            department,
            designation,
            costType,
            subCostType,
            subHead,
            head,
            category,
            tds,
            gstRate,
            addressLineOne,
            addressLineTwo,
            city,
            state,
            postalCode,
            country,
            bankName,
            accountNumber,
            ifscCode,
            bankAddress,
            isPrimaryBank,
            documents
        } = req.body;

        console.log("📥 Request Body:", req.body);

        // Validation
        if (!name || !vendorCompany || !email || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, company, email, and phone are required"
            });
        }

        // Check if vendor exists
        const checkQuery = `
            SELECT id FROM flut_vendors 
            WHERE email = ? OR pan = ? OR gst = ?
        `;
        
        db.query(checkQuery, [email, pan, gst], (err, result) => {
            if (err) {
                console.log("❌ Database Error:", err);
                return res.status(500).json({
                    success: false,
                    message: "Database error",
                    error: err.message
                });
            }

            if (result.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "Vendor already exists with this email, PAN, or GST"
                });
            }

            // Insert vendor
            const insertQuery = `
                INSERT INTO flut_vendors SET
                name = ?,
                vendor_company = ?,
                contact_person = ?,
                contact_person_phone = ?,
                email = ?,
                phone = ?,
                gst = ?,
                pan = ?,
                department = ?,
                designation = ?,
                cost_type = ?,
                sub_cost_type = ?,
                sub_head = ?,
                head = ?,
                category = ?,
                tds = ?,
                gst_rate = ?,
                address_line_one = ?,
                address_line_two = ?,
                city = ?,
                state = ?,
                postal_code = ?,
                country = ?,
                bank_name = ?,
                account_number = ?,
                ifsc_code = ?,
                bank_address = ?,
                is_primary_bank = ?,
                aadhaar_document = ?,
                pan_document = ?,
                gst_certificate = ?,
                cheque_copy = ?,
                vrf_document = ?,
                other_document = ?
            `;

            const values = [
                name,
                vendorCompany,
                contactPerson || null,
                contactPersonPhone || null,
                email,
                phone,
                gst || null,
                pan || null,
                department || null,
                designation || null,
                costType || null,
                subCostType || null,
                subHead || null,
                head || null,
                category || null,
                tds || null,
                gstRate || null,
                addressLineOne || null,
                addressLineTwo || null,
                city || null,
                state || null,
                postalCode || null,
                country || 'India',
                bankName || null,
                accountNumber || null,
                ifscCode || null,
                bankAddress || null,
                isPrimaryBank || false,
                documents?.aadhaar || null,
                documents?.pan || null,
                documents?.gstCertificate || null,
                documents?.cheque || null,
                documents?.vrf || null,
                documents?.other || null
            ];

            db.query(insertQuery, values, (err, result) => {
                if (err) {
                    console.log("❌ Insert Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Failed to register vendor",
                        error: err.message
                    });
                }

                console.log("✅ Vendor registered successfully!");
                console.log("📌 Vendor ID:", result.insertId);

                return res.status(201).json({
                    success: true,
                    message: "Vendor registered successfully!",
                    vendorId: result.insertId,
                    data: {
                        id: result.insertId,
                        name,
                        email,
                        vendorCompany,
                        status: 'pending'
                    }
                });
            });
        });

    } catch (error) {
        console.log("❌ Register Vendor Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 2. GET ALL VENDORS
// ============================================
exports.getAllVendors = (req, res) => {
    try {
        console.log("🚀 Get All Vendors API called");

        db.query(`
            SELECT 
                id, name, vendor_company, email, phone,
                city, state, status, created_at
            FROM flut_vendors 
            ORDER BY created_at DESC
        `, (err, results) => {
            if (err) {
                console.log("❌ Database Error:", err);
                return res.status(500).json({
                    success: false,
                    message: "Database error",
                    error: err.message
                });
            }

            console.log(`✅ Found ${results.length} vendors`);

            return res.status(200).json({
                success: true,
                count: results.length,
                data: results
            });
        });

    } catch (error) {
        console.log("❌ Get All Vendors Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 3. GET VENDOR BY ID
// ============================================
exports.getVendorById = (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🚀 Get Vendor API called for ID: ${id}`);

        db.query(
            "SELECT * FROM flut_vendors WHERE id = ?",
            [id],
            (err, results) => {
                if (err) {
                    console.log("❌ Database Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database error",
                        error: err.message
                    });
                }

                if (results.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Vendor not found"
                    });
                }

                return res.status(200).json({
                    success: true,
                    data: results[0]
                });
            }
        );

    } catch (error) {
        console.log("❌ Get Vendor Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 4. UPDATE VENDOR STATUS
// ============================================
exports.updateVendorStatus = (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;
        
        console.log(`🚀 Update Vendor Status API called for ID: ${id}`);
        console.log(`📊 New Status: ${status}`);

        if (!['pending', 'approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status. Must be: pending, approved, or rejected"
            });
        }

        db.query(
            "UPDATE flut_vendors SET status = ? WHERE id = ?",
            [status, id],
            (err, result) => {
                if (err) {
                    console.log("❌ Database Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database error",
                        error: err.message
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Vendor not found"
                    });
                }

                console.log(`✅ Vendor ${id} status updated to ${status}`);

                return res.status(200).json({
                    success: true,
                    message: `Vendor status updated to ${status}`,
                    data: { id, status }
                });
            }
        );

    } catch (error) {
        console.log("❌ Update Vendor Status Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 5. DELETE VENDOR
// ============================================
exports.deleteVendor = (req, res) => {
    try {
        const { id } = req.params;
        console.log(`🚀 Delete Vendor API called for ID: ${id}`);

        db.query(
            "DELETE FROM flut_vendors WHERE id = ?",
            [id],
            (err, result) => {
                if (err) {
                    console.log("❌ Database Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database error",
                        error: err.message
                    });
                }

                if (result.affectedRows === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Vendor not found"
                    });
                }

                console.log(`✅ Vendor ${id} deleted successfully`);

                return res.status(200).json({
                    success: true,
                    message: "Vendor deleted successfully"
                });
            }
        );

    } catch (error) {
        console.log("❌ Delete Vendor Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 6. GET VENDOR STATISTICS
// ============================================
exports.getVendorStats = (req, res) => {
    try {
        console.log("🚀 Get Vendor Stats API called");

        db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending,
                SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved,
                SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected
            FROM flut_vendors
        `, (err, results) => {
            if (err) {
                console.log("❌ Database Error:", err);
                return res.status(500).json({
                    success: false,
                    message: "Database error",
                    error: err.message
                });
            }

            return res.status(200).json({
                success: true,
                data: results[0]
            });
        });

    } catch (error) {
        console.log("❌ Get Vendor Stats Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};

// ============================================
// 7. VENDOR LOGIN (NEW)
// ============================================
// ============================================
// 7. VENDOR LOGIN (Using Name & Phone Only)
// ============================================
exports.loginVendor = async (req, res) => {
    try {
        console.log("🚀 Vendor Login API called");
        console.log("📥 Request Headers:", req.headers);
        console.log("📥 Request Body:", req.body);
        console.log("📥 Request Body Type:", typeof req.body);
        
        const { name, phone } = req.body;

        console.log("📥 Extracted name:", name);
        console.log("📥 Extracted phone:", phone);
        console.log("📥 Name type:", typeof name);
        console.log("📥 Phone type:", typeof phone);

        if (!name || !phone) {
            console.log("❌ Missing name or phone");
            return res.status(400).json({
                success: false,
                message: "Name and phone number are required"
            });
        }

        // Log the exact query being executed
        console.log(`🔍 Query: SELECT * FROM flut_vendors WHERE name = '${name}' AND phone = '${phone}'`);
        
        db.query(
            "SELECT * FROM flut_vendors WHERE name = ? AND phone = ?",
            [name, phone],
            async (err, result) => {
                if (err) {
                    console.log("❌ Database Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database error",
                        error: err.message
                    });
                }

                console.log("📊 Query Result Length:", result.length);
                console.log("📊 Query Result:", JSON.stringify(result, null, 2));

                if (result.length === 0) {
                    console.log("❌ No vendor found");
                    return res.status(404).json({
                        success: false,
                        message: "Vendor not found"
                    });
                }

                const vendor = result[0];
                console.log("✅ Vendor found:", vendor.name);

                const token = jwt.sign(
                    {
                        id: vendor.id,
                        name: vendor.name,
                        phone: vendor.phone
                    },
                    process.env.JWT_SECRET || 'your_secret_key_here',
                    { expiresIn: '7d' }
                );

                return res.status(200).json({
                    success: true,
                    message: "Login successful! Welcome back " + vendor.name,
                    token: token,
                    data: vendor
                });
            }
        );

    } catch (error) {
        console.log("❌ Login Vendor Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};
// ============================================
// 8. GET VENDOR PROFILE (NEW - Protected)
// ============================================
exports.getVendorProfile = async (req, res) => {
    try {
        // Get vendor ID from JWT token (set by auth middleware)
        const vendorId = req.userId;

        console.log(`🚀 Get Vendor Profile API called for ID: ${vendorId}`);

        db.query(
            `SELECT 
                id, name, vendor_company, contact_person, contact_person_phone, 
                email, phone, gst, pan, 
                department, designation, cost_type, sub_cost_type, sub_head, 
                head, category, tds, gst_rate,
                address_line_one, address_line_two, city, state, postal_code, country,
                bank_name, account_number, ifsc_code, bank_address, is_primary_bank,
                aadhaar_document, pan_document, gst_certificate, cheque_copy,
                status, created_at 
            FROM flut_vendors 
            WHERE id = ?`,
            [vendorId],
            (err, result) => {
                if (err) {
                    console.log("❌ Database Error:", err);
                    return res.status(500).json({
                        success: false,
                        message: "Database error",
                        error: err.message
                    });
                }

                if (result.length === 0) {
                    return res.status(404).json({
                        success: false,
                        message: "Vendor not found"
                    });
                }

                return res.status(200).json({
                    success: true,
                    data: result[0]
                });
            }
        );

    } catch (error) {
        console.log("❌ Get Vendor Profile Error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Internal server error"
        });
    }
};