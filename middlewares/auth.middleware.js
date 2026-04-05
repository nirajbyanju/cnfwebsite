import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
    let token = "";
    const cookies = req.headers.cookie;
    if (cookies) {
        const tokenCookie = cookies.split('; ').find(row => row.startsWith('token='));
        if (tokenCookie) {
            token = tokenCookie.split('=')[1];
        }
    }

    if (!token) {
        if (req.headers.accept && req.headers.accept.includes("text/html")) {
            return res.redirect("/admin/login");
        }
        return res.status(401).json({ message: "Unauthorized. Please log in." });
    }


    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            if (req.headers.accept && req.headers.accept.includes("text/html")) {
                return res.redirect("/admin/login");
            }
            return res.status(401).json({ message: "Unauthorized token" });
        }
        req.user = decoded;
        next();
    });
};

// 🚗 Redirect If Authenticated: If you are already logged in, you shouldn't see the login page again.
export const redirectIfAuthenticated = (req, res, next) => {
    let token = "";
    const cookies = req.headers.cookie;

    if (cookies) {
        const tokenCookie = cookies.split('; ').find(row => row.startsWith('token='));
        if (tokenCookie) {
            token = tokenCookie.split('=')[1];
        }
    }

    if (token) {
        try {
            jwt.verify(token, process.env.JWT_SECRET);
            return res.redirect("/admin/dashboard");
        } catch (err) {
            next();
        }
    } else {
        next();
    }
};

