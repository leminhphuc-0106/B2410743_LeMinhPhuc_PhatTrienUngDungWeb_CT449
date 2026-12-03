const ApiError = require("../api_error");
const BorrowService = require("../services/borrow.service");
const MongoDB = require("../utils/mongodb.util");

// Hàm create.
exports.create = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    payload.MaNV = payload.MaNV || req.user?.id;

    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.create(payload);

    return res.status(201).send({
      message: "Lập phiếu mượn sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Create borrow error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi lập phiếu mượn sách."));
  }
};

// Hàm findAll.
exports.findAll = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.findWithDetails();

    return res.send(result);
  } catch (error) {
    console.error("Find borrows error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách phiếu mượn."));
  }
};

// Hàm findOne.
exports.findOne = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.findById(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send(result);
  } catch (error) {
    console.error("Find borrow error:", error);
    return next(new ApiError(500, "Lỗi khi lấy phiếu mượn."));
  }
};

// Hàm findByReader.
exports.findByReader = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.findByReader(req.params.MaDocGia);

    return res.send(result);
  } catch (error) {
    if (error.message === "Mã độc giả không hợp lệ") {
      return next(new ApiError(400, error.message));
    }

    console.error("Find borrows by reader error:", error);
    return next(new ApiError(500, "Lỗi khi lấy lịch sử mượn sách."));
  }
};

// Hàm update.
exports.update = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.update(req.params.id, req.body);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Cập nhật phiếu mượn thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Update borrow error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi cập nhật phiếu mượn."));
  }
};

// Hàm returnBook.
exports.returnBook = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.returnBook(
      req.params.id,
      req.body.NgayTra || new Date()
    );

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Trả sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Return book error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi trả sách."));
  }
};

// Hàm requestBorrow (độc giả gửi yêu cầu mượn).
exports.requestBorrow = async (req, res, next) => {
  try {
    const payload = { ...req.body };

    if (req.user?.accountType === "docgia") {
      payload.MaDocGia = req.user.id;
    }

    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.requestBorrow(payload);

    return res.status(201).send({
      message: "Gửi yêu cầu mượn sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Request borrow error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi gửi yêu cầu mượn sách."));
  }
};

// Hàm approve (duyệt yêu cầu mượn).
exports.approve = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.approve(req.params.id, req.user?.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Duyệt yêu cầu mượn sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Approve borrow error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi duyệt yêu cầu mượn."));
  }
};

// Hàm reject (từ chối yêu cầu mượn / gia hạn).
exports.reject = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.reject(req.params.id, req.body.LyDoTuChoi);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Đã từ chối yêu cầu.",
      data: result,
    });
  } catch (error) {
    console.error("Reject borrow error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi từ chối yêu cầu."));
  }
};

// Hàm requestRenew (độc giả gửi yêu cầu gia hạn).
exports.requestRenew = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);

    if (req.user?.accountType === "docgia") {
      const borrow = await borrowService.findById(req.params.id);

      if (!borrow) {
        return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
      }

      if (String(borrow.MaDocGia) !== String(req.user.id)) {
        return next(
          new ApiError(403, "Bạn chỉ có thể gia hạn phiếu mượn của mình.")
        );
      }
    }

    const result = await borrowService.requestRenew(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Gửi yêu cầu gia hạn thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Request renew error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi gửi yêu cầu gia hạn."));
  }
};

// Hàm approveRenew (phê duyệt gia hạn).
exports.approveRenew = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.approveRenew(
      req.params.id,
      req.body.NgayHenTraMoi
    );

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Phê duyệt gia hạn thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Approve renew error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi phê duyệt gia hạn."));
  }
};

// Hàm findOverdue (danh sách phiếu quá hạn).
exports.findOverdue = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.findOverdue();

    return res.send(result);
  } catch (error) {
    console.error("Find overdue borrows error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách quá hạn."));
  }
};

// Hàm getStats (thống kê hoạt động mượn trả).
exports.getStats = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const [stats, topBooks] = await Promise.all([
      borrowService.getActivityStats(),
      borrowService.getTopBorrowedBooks(req.query.days || 7, req.query.limit || 5),
    ]);

    return res.send({ ...stats, topBooks });
  } catch (error) {
    console.error("Get borrow stats error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thống kê mượn trả."));
  }
};

// Hàm delete.
exports.delete = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.delete(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy phiếu mượn."));
    }

    return res.send({
      message: "Xóa phiếu mượn thành công.",
    });
  } catch (error) {
    console.error("Delete borrow error:", error);
    return next(new ApiError(500, "Lỗi khi xóa phiếu mượn."));
  }
};
