// Middleware cho phép nhân viên và quản trị viên truy cập khu vực quản trị.
const verifyEmployee = (req, res, next) => {
  const { accountType, ChucVu } = req.user || {};

  if (accountType !== "nhanvien" || !["admin", "staff"].includes(ChucVu)) {
    return res.status(403).send({
      message: "Bạn không có quyền truy cập khu vực quản trị!",
    });
  }

  return next();
};

module.exports = verifyEmployee;
