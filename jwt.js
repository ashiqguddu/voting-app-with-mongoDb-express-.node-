 
const jwt = require("jsonwebtoken");
 
const jwtMiddleware = function (req, res, next) {
 const authHeader = req.headers["authorization"]; // OR req.get("authorization")


  if (!authHeader)
    return res.status(401).json({
      error: "invalid token found  ",
    });

  const token = authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ error: "you are Unauthorized " });

  try {
    const decoded = jwt.verify(token, process.env.jwt_secretKey);

    req.user = decoded;
    next();
  } catch (error) {
    console.log(error);
    res.status(401).json({ message: "invalid token comes from jwt  " });
  }
};

const generateJwtToken = function (userData) {
  return jwt.sign(userData, process.env.jwt_secretKey);
};

module.exports = { jwtMiddleware, generateJwtToken };
