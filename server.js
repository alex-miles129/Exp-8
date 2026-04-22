const express = require("express");
const jwt = require("jsonwebtoken");
const app = express();
app.use(express.json());
const SECRET_KEY = "mysecretkey";
const users = [
    { email: "test1@gmail.com", mobile: "+911234567890" },
    { email: "test2@gmail.com", mobile: "+919876543210" }
];
function isValidEmail(email) {
    if (!email) return false;
    if (!email.includes("@")) return false;
    const parts = email.split("@");
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    if (!local || !domain) return false;
    if (!domain.includes(".")) return false;
    if (domain.startsWith(".") || domain.endsWith(".")) return false;
    return true;
}
function isValidMobile(mobile) {
    if (!mobile) return false;
    if (!mobile.startsWith("+91")) return false;
    const numberPart = mobile.slice(3);
    if (numberPart.length !== 10) return false;
    for (let i = 0; i < numberPart.length; i++) {
        if (numberPart[i] < '0' || numberPart[i] > '9') {
            return false;
        }
    }
    return true;
}
app.post("/validate", (req, res) => {
    const { email, mobile } = req.body;
    if (!isValidEmail(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }
    if (!isValidMobile(mobile)) {
        return res.status(400).json({ message: "Invalid mobile format" });
    }
    const user = users.find(
        (u) => u.email === email && u.mobile === mobile
    );
    if (!user) {
        return res.status(401).json({ message: "Invalid data" });
    }
    const token = jwt.sign({ email }, SECRET_KEY, { expiresIn: "1h" });
    res.json({ token });
});
function verifyToken(req, res, next) {
    const header = req.headers["authorization"];
    if (!header) {
        return res.status(403).json({ message: "Token required" });
    }
    const token = header.split(" ")[1];
    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Invalid token" });
        }
        req.user = decoded;
        next();
    });
}
app.get("/dashboard", verifyToken, (req, res) => {
    res.json({ message: "Welcome to My Dashboard" });
});
app.listen(3000, () => {
    console.log("Server running on port 3000");
});