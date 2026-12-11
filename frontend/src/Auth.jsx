
import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API from "./api";

function Auth({ mode }) {
    const navigate = useNavigate();
    const location = useLocation();

    const [isLogin, setIsLogin] = useState(mode === "login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState(
        location.state?.message || ""
    );

    async function handleSubmit(e) {
        e.preventDefault();
        setMessage("");

        try {
            if (isLogin) {
                const response = await API.post("/users/login", {
                    email,
                    password
                });

                localStorage.setItem("token", response.data.token);
                localStorage.setItem(
                    "user",
                    JSON.stringify(response.data.user)
                );

                navigate("/");
            } else {
                await API.post("/users/register", {
                    name,
                    email,
                    password,
                    phone
                });

                navigate("/login", {
                    state: {
                        message: "Registration successful! Please login."
                    }
                });
            }
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        }
    }

    return (
        <div style={{
            minHeight: "100vh",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            background: "#f5f1eb",
            padding: "20px"
        }}>
            <div style={{
                width: "100%",
                maxWidth: "420px",
                background: "white",
                padding: "35px",
                border: "2px solid black",
                borderRadius: "12px",
                boxShadow: "5px 5px 0 black"
            }}>
                <h1 style={{ textAlign: "center" }}>
                    Book<span style={{ color: "#a66b3f" }}>Loop</span>
                </h1>

                <h2 style={{ textAlign: "center" }}>
                    {isLogin ? "Login to Your Account" : "Create an Account"}
                </h2>

                <form onSubmit={handleSubmit}>
                    {!isLogin && (
                        <>
                            <label>Name</label>
                            <input
                                style={inputStyle}
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                required
                            />

                            <label>Phone</label>
                            <input
                                style={inputStyle}
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                placeholder="Enter phone number"
                            />
                        </>
                    )}

                    <label>Email</label>
                    <input
                        style={inputStyle}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        required
                    />

                    <label>Password</label>
                    <input
                        style={inputStyle}
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        required
                    />

                    <button
                        type="submit"
                        className="exchange-btn"
                        style={{ width: "100%", marginTop: "20px" }}
                    >
                        {isLogin ? "Login" : "Register"}
                    </button>
                </form>

                {message && (
                    <p style={{
                        textAlign: "center",
                        marginTop: "15px",
                        color: "#a33"
                    }}>
                        {message}
                    </p>
                )}

                <p style={{ textAlign: "center", marginTop: "20px" }}>
                    {isLogin
                        ? "Don't have an account?"
                        : "Already have an account?"}
                    {" "}
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setMessage("");
                        }}
                        style={{
                            border: "none",
                            background: "none",
                            color: "#a66b3f",
                            cursor: "pointer",
                            fontWeight: "bold"
                        }}
                    >
                        {isLogin ? "Register" : "Login"}
                    </button>
                </p>
            </div>
        </div>
    );
}

const inputStyle = {
    width: "100%",
    padding: "12px",
    marginTop: "8px",
    marginBottom: "15px",
    border: "1px solid black",
    borderRadius: "5px",
    boxSizing: "border-box"
};

export default Auth;
