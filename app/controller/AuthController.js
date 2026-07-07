const bcrypt = require("bcrypt");
const Auth = require("../models/auth");
const jwt = require("jsonwebtoken");

class AuthController {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      if (!name || !email || !password) {
        return res.status(400).json({
          status: false,
          message: "All fields are required!",
        });
      }

      const existingUser = await Auth.findOne({ email: email.trim() });
      if (existingUser) {
        return res.status(400).json({
          status: false,
          message: "User already exists!",
        });
      }
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);
      const user = new Auth({
        name,
        email,
        isVerified: true,
        password: passwordHash,
      });
      const data = await user.save();
      return res.status(201).json({
        status: true,
        message: "User registered successfully!",
        data: data,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal server error!",
      });
    }
  }

  //login
  async login(req, res) {
    try {
      const { email, password } = req.body;
      if (!email || !password) {
        return res.status(400).json({
          status: false,
          message: "All fields are required!",
        });
      }

      const user = await Auth.findOne({ email: email.trim() });
      if (!user) {
        return res.status(400).json({
          status: false,
          message: "Invalid email or password!",
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({
          status: false,
          message: "Invalid email or password!",
        });
      }
      const accessToken = jwt.sign(
        { id: user._id },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: "5m" },
      );
      const refreshToken = jwt.sign(
        { id: user._id },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: "7d" },
      );

      user.refreshToken = refreshToken;
      await user.save();
      res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });

      req.session.userId = user._id;
      req.session.email = user.email;

      return res.status(200).json({
        status: true,
        message: "Login successful!",
        data: user,
        accessToken: accessToken,
      });
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: "Internal server error!",
      });
    }
  }

  // Refresh Access Token
async refreshToken(req, res) {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        status: false,
        message: "Refresh token not found.",
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.REFRESH_TOKEN_SECRET
    );

    // Find user
    const user = await Auth.findById(decoded.id);

    if (!user) {
      return res.status(404).json({
        status: false,
        message: "User not found.",
      });
    }
// console.log("Cookie Token:", refreshToken);
// console.log("DB Token:", user.refreshToken);
// console.log("Equal?", user.refreshToken === refreshToken);

    // Check if refresh token matches the one stored in DB
    if (user.refreshToken !== refreshToken) {
      return res.status(401).json({
        status: false,
        message: "Invalid refresh token.",
      });
    }

    // Generate new access token
    const accessToken = jwt.sign(
      { id: user._id },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "5m",
      }
    );

    return res.status(200).json({
      status: true,
      message: "New access token generated.",
      accessToken,
    });
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: "Refresh token expired or invalid.",
    });
  }
}
}
module.exports = new AuthController();
