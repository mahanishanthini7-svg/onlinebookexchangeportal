
const express = require("express");
const router = express.Router();

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const protect = require("../middleware/authMiddleware");

// Image upload configuration
const storage = multer.memoryStorage();

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 3 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
            "image/gif"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG, WEBP and GIF images are allowed"));
        }
    }
});

// Return safe user details without password
function userDetails(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        whatsapp: user.whatsapp || "",
        city: user.city || "",
        preferredContact: user.preferredContact || "WhatsApp",
        bio: user.bio || "",
        profilePicture: user.profilePicture || ""
    };
}

// API 1: Registration
router.post("/register", async (req, res) => {
    try {
        const { name, email, password, phone, whatsapp, city } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            phone: phone || "",
            whatsapp: whatsapp || "",
            city: city || ""
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 2: Login
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid password"
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        res.status(200).json({
            message: "Login successful!",
            token,
            user: userDetails(user)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 3: Get profile
router.get("/profile", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: userDetails(user)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 4: Update profile details
router.put("/profile", protect, async (req, res) => {
    try {
        const {
            name,
            phone,
            whatsapp,
            city,
            preferredContact,
            contactPreference,
            bio
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: "Name is required"
            });
        }

        const selectedPreference =
            preferredContact || contactPreference || "WhatsApp";

        if (!["Phone", "WhatsApp", "Email"].includes(selectedPreference)) {
            return res.status(400).json({
                message: "Invalid contact preference"
            });
        }

        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.name = name.trim();
        user.phone = phone || "";
        user.whatsapp = whatsapp || "";
        user.city = city || "";
        user.preferredContact = selectedPreference;
        user.bio = bio || "";

        await user.save();

        res.status(200).json({
            message: "Profile updated successfully!",
            user: userDetails(user)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// API 5: Upload or change profile picture
router.put(
    "/profile/picture",
    protect,
    (req, res, next) => {
        upload.single("profilePicture")(req, res, (error) => {
            if (error) {
                return res.status(400).json({
                    message: error.message
                });
            }
            next();
        });
    },
    async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    message: "Please select an image"
                });
            }

            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const base64Image = req.file.buffer.toString("base64");

            user.profilePicture =
                `data:${req.file.mimetype};base64,${base64Image}`;

            await user.save();

            res.status(200).json({
                message: "Profile picture uploaded successfully!",
                user: userDetails(user)
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// API 6: Remove profile picture
router.delete("/profile/picture", protect, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        user.profilePicture = "";

        await user.save();

        res.status(200).json({
            message: "Profile picture removed successfully!",
            user: userDetails(user)
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
