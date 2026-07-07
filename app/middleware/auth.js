// const jwt = require('jsonwebtoken')


// const AuthMiddileware = (req,res,next)=>{
//     const token = req.headers['authorization'] || req.headers['Authorization'] || req.headers['x-access-token'];
//     if(!token){
//         return res.status(401).json({
//             status: false,
//             message: "No token provided. Please provide valid token!"
//         })}
//         const accessToken = token.split(' ')[1];
//         if(!accessToken){
//             return res.status(401).json({
//                 status: false,
//                 message: 'Unauthorized Access. Token Invalid!'
//             })
//         }
//         try{
//             const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
//             req.user = decoded;
//             console.log('Decoded User:', decoded)
//         }catch(error){
//             return res.status(400).json({
//                 status: false,
//                 message: 'Invalid Token!'
//             })
//         }
//         return next();
// }

// module.exports = AuthMiddileware



const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  try {
    // Get Authorization header
    const authHeader =
      req.headers.authorization || req.headers["x-access-token"];

    // Check if header exists
    if (!authHeader) {
      return res.status(401).json({
        status: false,
        message: "No access token provided.",
      });
    }

    // Check Bearer format
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        status: false,
        message: "Invalid authorization format.",
      });
    }

    // Extract Access Token
    const accessToken = authHeader.split(" ")[1];

    if (!accessToken) {
      return res.status(401).json({
        status: false,
        message: "Access token is missing.",
      });
    }

    // Verify Access Token
    const decoded = jwt.verify(
      accessToken,
      process.env.ACCESS_TOKEN_SECRET
    );

    // Attach user data to request
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: "Invalid or expired access token.",
    });
  }
};

module.exports = authMiddleware;