const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config");

const PASSWORD_FIELDS = {
  docgia: "MatKhau",
  nhanvien: "Password",
};

class AuthService {
  // Hàm đăng nhập
  async login(accountService, Email, password, accountType) {
    const account = await accountService.findByEmail(Email);

    // Trả về null nếu không tìm thấy account
    if (!account) return null;

    // Tài khoản bị khóa thì không cho đăng nhập
    if (account.TrangThai && account.TrangThai !== "HoatDong") {
      const error = new Error("Tài khoản đã bị khóa. Vui lòng liên hệ thư viện.");
      error.statusCode = 403;
      throw error;
    }

    // Kiểm tra mật khẩu
    const passwordField = PASSWORD_FIELDS[accountType] || "MatKhau";
    const hashedPassword = account[passwordField];

    if (!hashedPassword) return null;

    const isMatch = await bcrypt.compare(password, hashedPassword);

    if (!isMatch) return null;


    const id = account.MSNV || account.MaDocGia || account._id;
    const payload = {
      id: id.toString(),
      accountType,
    };
    // Kiểm tra loại người dùng
    if (accountType === "nhanvien") {
      payload.ChucVu = account.ChucVu;
    }

    // Cấp JWT phù hợp cho người dùng
    const token = jwt.sign(payload, config.auth.jwtSecret, {
      expiresIn: "1d",
    });

    const accountInfo = {
      id: id.toString(),
      Email: account.Email,
    };

    if (accountType === "nhanvien") {
      accountInfo.MSNV = account.MSNV;
      accountInfo.HoTenNV = account.HoTenNV;
      accountInfo.ChucVu = account.ChucVu;
    } else {
      accountInfo.MaDocGia = account.MaDocGia;
      accountInfo.HoLot = account.HoLot;
      accountInfo.Ten = account.Ten;
    }

    return {
      token,
      account: accountInfo,
    };
  }
}

module.exports = AuthService;
