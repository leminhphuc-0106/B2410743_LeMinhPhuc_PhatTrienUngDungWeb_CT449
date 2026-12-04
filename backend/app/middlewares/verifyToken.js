const jwt = require("jsonwebtoken");
const config = require("../config");
const StaffService = require("../services/staff.service");
const MongoDB = require("../utils/mongodb.util");

const verifyToken = async (req, res, next) => {
  const token = req.headers["authorization"];

  if (!token) {
    return res.status(403).send({ message: "No token provided!" });
  }

  let decoded;

  try {
    const bearerToken = token.split(" ")[1];
    decoded = jwt.verify(bearerToken, config.auth.jwtSecret);
  } catch (error) {
    console.error("Token verification failed:", error.message);
    return res.status(401).send({ message: "Unauthorized!" });
  }

  if (decoded.accountType === "nhanvien") {
    try {
      const staffService = new StaffService(MongoDB.client);
      const staff = await staffService.findById(decoded.id);

      if (!staff || (staff.TrangThai && staff.TrangThai !== "HoatDong")) {
        return res.status(403).send({
          message: "Tài khoản nhân viên đã bị khóa hoặc không còn tồn tại.",
        });
      }
    } catch (error) {
      console.error("Staff status verification failed:", error.message);
      return res.status(500).send({
        message: "Không thể xác thực trạng thái tài khoản nhân viên.",
      });
    }
  }

  req.user = decoded;
  req.id = decoded.id;

  return next();
};

module.exports = verifyToken;
