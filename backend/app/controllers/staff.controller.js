const bcrypt = require("bcryptjs");
const ApiError = require("../api_error");
const StaffService = require("../services/staff.service");
const AuthService = require("../services/auth.service");
const MongoDB = require("../utils/mongodb.util");

const authService = new AuthService();

// Hàm register.
exports.register = async (req, res, next) => {
  const { HoTenNV, Email, Password, ChucVu, Diachi, SoDienThoai, HinhAnh } =
    req.body;
  const role = ChucVu || "staff";

  if (!HoTenNV || !Email || !Password) {
    return next(
      new ApiError(400, "Vui lòng điền đầy đủ thông tin bắt buộc")
    );
  }

  if (!["admin", "staff"].includes(role)) {
    return next(new ApiError(400, "Chức vụ phải là admin hoặc staff"));
  }

  try {
    const staffService = new StaffService(MongoDB.client);
    const existing = await staffService.findByEmail(Email);

    if (existing) {
      return next(new ApiError(400, "Email đã tồn tại"));
    }

    const hashedPassword = await bcrypt.hash(Password, 10);

    const result = await staffService.create({
      HoTenNV,
      Email,
      Password: hashedPassword,
      ChucVu: role,
      Diachi,
      SoDienThoai,
      HinhAnh,
    });

    const { Password: _password, ...safeStaff } = result;

    return res.status(201).json({
      message: "Tạo tài khoản nhân viên thành công",
      data: safeStaff,
    });
  } catch (error) {
    console.error("Register staff error:", error);
    return next(new ApiError(500, "Lỗi khi tạo tài khoản nhân viên"));
  }
};

// Hàm login.
exports.login = async (req, res, next) => {
  const { Email, Password } = req.body;

  if (!Email || !Password) {
    return next(new ApiError(400, "Email và mật khẩu là bắt buộc"));
  }

  try {
    const staffService = new StaffService(MongoDB.client);
    const result = await authService.login(
      staffService,
      Email,
      Password,
      "nhanvien"
    );

    if (!result) {
      return next(
        new ApiError(401, "Email hoặc mật khẩu không chính xác")
      );
    }

    return res.send(result);
  } catch (error) {
    console.error("Staff login error:", error);
    return next(new ApiError(error.statusCode || 500, error.message || "Lỗi khi đăng nhập nhân viên"));
  }
};

// Hàm getProfile.
exports.getProfile = async (req, res, next) => {
  try {
    const staffService = new StaffService(MongoDB.client);
    const staff = await staffService.findById(req.id);

    if (!staff) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const { Password, ...safeStaff } = staff;

    return res.send(safeStaff);
  } catch (error) {
    console.error("Get staff profile error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thông tin nhân viên"));
  }
};

exports.updateOwnPhone = async (req, res, next) => {
  const body = req.body || {};
  const fields = Object.keys(body);

  if (fields.some((field) => field !== "SoDienThoai")) {
    return next(
      new ApiError(400, "Chỉ được cập nhật số điện thoại của chính mình")
    );
  }

  if (typeof body.SoDienThoai !== "string" || !body.SoDienThoai.trim()) {
    return next(new ApiError(400, "Vui lòng nhập số điện thoại"));
  }

  try {
    const staffService = new StaffService(MongoDB.client);
    const updated = await staffService.updatePhone(
      req.id,
      body.SoDienThoai.trim()
    );

    if (!updated) {
      return next(new ApiError(404, "Không tìm thấy tài khoản nhân viên"));
    }

    const { Password: _password, ...safeStaff } = updated;

    return res.send({
      message: "Cập nhật số điện thoại thành công",
      data: safeStaff,
    });
  } catch (error) {
    console.error("Update staff phone error:", error);
    return next(new ApiError(500, "Lỗi khi cập nhật số điện thoại"));
  }
};

// Hàm getById.
exports.getById = async (req, res, next) => {
  try {
    const staffService = new StaffService(MongoDB.client);
    const staff = await staffService.findById(req.params.id);

    if (!staff) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const { Password, ...safeStaff } = staff;

    return res.send(safeStaff);
  } catch (error) {
    console.error("Get staff error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thông tin nhân viên"));
  }
};

// Hàm getAll.
exports.getAll = async (req, res, next) => {
  try {
    const staffService = new StaffService(MongoDB.client);
    const staffs = await staffService.findAll();

    // Hàm callback xử lý từng phần tử.
    const safeStaffs = staffs.map(({ Password, ...staff }) => staff);

    return res.send(safeStaffs);
  } catch (error) {
    console.error("Get staffs error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách nhân viên"));
  }
};

// Hàm setStatus (khóa / mở khóa tài khoản nhân viên).
exports.setStatus = async (req, res, next) => {
  try {
    const TrangThai = req.body.TrangThai;

    if (!["HoatDong", "BiKhoa"].includes(TrangThai)) {
      return next(
        new ApiError(400, "Trạng thái tài khoản phải là HoatDong hoặc BiKhoa")
      );
    }

    if (String(req.params.id) === String(req.id) && TrangThai === "BiKhoa") {
      return next(new ApiError(400, "Bạn không thể tự khóa tài khoản của mình"));
    }

    const staffService = new StaffService(MongoDB.client);
    const currentStaff = await staffService.findById(req.params.id);

    if (!currentStaff) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    if (currentStaff.ChucVu !== "staff") {
      return next(
        new ApiError(403, "Chỉ được khóa hoặc mở khóa tài khoản nhân viên")
      );
    }

    const updated = await staffService.setStatus(req.params.id, TrangThai);

    if (!updated) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const { Password: _password, ...safeStaff } = updated;

    return res.send({
      message:
        TrangThai === "BiKhoa"
          ? "Đã khóa tài khoản nhân viên"
          : "Đã mở khóa tài khoản nhân viên",
      data: safeStaff,
    });
  } catch (error) {
    console.error("Set staff status error:", error);
    return next(new ApiError(500, "Lỗi khi cập nhật trạng thái nhân viên"));
  }
};
