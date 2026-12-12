
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
require("dotenv").config();

const User = require("./models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function resetPassword() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("MongoDB connected!");

        const email = "nisha123@gmail.com";

        const user = await User.findOne({ email });

        if (!user) {
            console.log("Account not found:", email);
            return;
        }

        rl.question("Enter your new BookLoop password: ", async (password) => {
            try {
                if (!password || password.length < 8) {
                    console.log("Password must contain at least 8 characters.");
                    return;
                }

                const hashedPassword = await bcrypt.hash(password, 10);

                user.password = hashedPassword;
                await user.save();

                console.log("Password reset successfully!");
                console.log("You can now log in to BookLoop.");
            } catch (error) {
                console.log("Reset failed:", error.message);
            } finally {
                rl.close();
                await mongoose.disconnect();
            }
        });

    } catch (error) {
        console.log("Error:", error.message);
        rl.close();
        await mongoose.disconnect().catch(() => {});
    }
}

resetPassword();
