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

  if (!HoTenNV || !Email || !Password) {
    return next(
      new ApiError(400, "Vui lòng điền đầy đủ thông tin bắt buộc")
    );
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
      ChucVu,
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

// Hàm update.
exports.update = async (req, res, next) => {
  try {
    if (req.user?.ChucVu !== "admin") {
      delete req.body.ChucVu;
    }

    const staffService = new StaffService(MongoDB.client);

    const currentStaff = await staffService.findById(req.params.id);

    if (!currentStaff) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    if (req.body.Email && req.body.Email !== currentStaff.Email) {
      const emailExists = await staffService.findByEmail(req.body.Email);

      if (emailExists) {
        return next(new ApiError(400, "Email đã được sử dụng"));
      }
    }

    const updated = await staffService.update(req.params.id, req.body);

    if (!updated) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const { Password, ...safeStaff } = updated;

    return res.send({
      message: "Cập nhật thông tin nhân viên thành công",
      data: safeStaff,
    });
  } catch (error) {
    console.error("Update staff error:", error);
    return next(new ApiError(500, "Lỗi khi cập nhật nhân viên"));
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

// Hàm deleteById.
exports.deleteById = async (req, res, next) => {
  try {
    const staffService = new StaffService(MongoDB.client);
    const result = await staffService.delete(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    return res.send({
      message: "Xóa nhân viên thành công",
    });
  } catch (error) {
    console.error("Delete staff error:", error);
    return next(new ApiError(500, "Lỗi khi xóa nhân viên"));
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

// Hàm setRole (phân quyền nhân viên).
exports.setRole = async (req, res, next) => {
  try {
    const { ChucVu } = req.body;

    if (!["admin", "staff"].includes(ChucVu)) {
      return next(new ApiError(400, "Chức vụ phải là admin hoặc staff"));
    }

    if (
      String(req.params.id) === String(req.id) &&
      ChucVu !== req.user?.ChucVu
    ) {
      return next(
        new ApiError(400, "Bạn không thể tự thay đổi quyền của mình")
      );
    }

    const staffService = new StaffService(MongoDB.client);
    const updated = await staffService.setRole(req.params.id, ChucVu);

    if (!updated) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const { Password: _password, ...safeStaff } = updated;

    return res.send({
      message: "Cập nhật quyền nhân viên thành công",
      data: safeStaff,
    });
  } catch (error) {
    console.error("Set staff role error:", error);
    return next(new ApiError(500, "Lỗi khi phân quyền nhân viên"));
  }
};

// Hàm changePassword.
exports.changePassword = async (req, res, next) => {
  const { MatKhauCu, MatKhauMoi } = req.body;

  if (!MatKhauCu || !MatKhauMoi) {
    return next(new ApiError(400, "Vui lòng nhập mật khẩu cũ và mật khẩu mới"));
  }

  if (String(MatKhauMoi).length < 6) {
    return next(new ApiError(400, "Mật khẩu mới phải có ít nhất 6 ký tự"));
  }

  try {
    const staffService = new StaffService(MongoDB.client);
    const staff = await staffService.findById(req.id);

    if (!staff) {
      return next(new ApiError(404, "Không tìm thấy nhân viên"));
    }

    const isMatch = await bcrypt.compare(MatKhauCu, staff.Password || "");

    if (!isMatch) {
      return next(new ApiError(400, "Mật khẩu cũ không chính xác"));
    }

    const hashedPassword = await bcrypt.hash(MatKhauMoi, 10);
    await staffService.changePassword(req.id, hashedPassword);

    return res.send({ message: "Đổi mật khẩu thành công" });
  } catch (error) {
    console.error("Change staff password error:", error);
    return next(new ApiError(500, "Lỗi khi đổi mật khẩu"));
  }
};
