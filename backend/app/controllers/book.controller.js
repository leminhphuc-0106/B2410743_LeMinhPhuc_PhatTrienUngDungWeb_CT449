const ApiError = require("../api_error");
const BookService = require("../services/book.service");
const MongoDB = require("../utils/mongodb.util");

// Hàm create.
exports.create = async (req, res, next) => {
  try {
    if (!req.body.TenSach || !req.body.TenSach.trim()) {
      return next(new ApiError(400, "Tên sách là bắt buộc."));
    }

    const bookService = new BookService(MongoDB.client);
    const result = await bookService.create(req.body);

    return res.status(201).send({
      message: "Thêm sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Create book error:", error);
    return next(new ApiError(500, "Lỗi khi thêm sách."));
  }
};

// Hàm findAll.
exports.findAll = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findAll(req.query.MaTheLoai);

    return res.send(result);
  } catch (error) {
    if (error.message === "Mã thể loại không hợp lệ.") {
      return next(new ApiError(400, error.message));
    }

    console.error("Find books error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách."));
  }
};

// Hàm findOne.
exports.findOne = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findById(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy sách."));
    }

    return res.send(result);
  } catch (error) {
    console.error("Find book error:", error);
    return next(new ApiError(500, "Lỗi khi tìm sách."));
  }
};

// Hàm findByTitle.
exports.findByTitle = async (req, res, next) => {
  try {
    const { TenSach } = req.query;

    if (!TenSach) {
      return next(new ApiError(400, "Vui lòng nhập tên sách cần tìm."));
    }

    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findByTitle(TenSach);

    return res.send(result);
  } catch (error) {
    console.error("Find book by title error:", error);
    return next(new ApiError(500, "Lỗi khi tìm kiếm sách."));
  }
};

// Hàm update.
exports.update = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.update(req.params.id, req.body);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy sách để cập nhật."));
    }

    return res.send({
      message: "Cập nhật sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Update book error:", error);
    return next(new ApiError(500, "Lỗi khi cập nhật sách."));
  }
};

// Hàm delete.
exports.delete = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.delete(req.params.id);

    return res.send({
      message: "Xóa sách thành công.",
      data: result,
    });
  } catch (error) {
    if (error.message === "ID không hợp lệ.") {
      return next(new ApiError(400, error.message));
    }

    if (error.message === "Không thể xóa sách vì đã được mượn.") {
      return next(new ApiError(400, error.message));
    }

    if (error.message === "Không tìm thấy sách để xóa.") {
      return next(new ApiError(404, error.message));
    }

    console.error("Delete book error:", error);
    return next(new ApiError(500, "Lỗi khi xóa sách."));
  }
};

// Hàm readerFindAll (không trả về giá sách).
exports.readerFindAll = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findAllForReader(req.query.MaTheLoai);

    return res.send(result);
  } catch (error) {
    if (error.message === "Mã thể loại không hợp lệ.") {
      return next(new ApiError(400, error.message));
    }

    console.error("Find reader books error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách."));
  }
};

// Hàm readerFindFeatured (sách nổi bật theo lượt mượn, không trả về giá sách).
exports.readerFindFeatured = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findAllFeaturedForReader(req.query.limit);

    return res.send(result);
  } catch (error) {
    console.error("Find featured books error:", error);
    return next(new ApiError(500, "Lỗi khi lấy danh sách sách nổi bật."));
  }
};

// Hàm readerFindOne (không trả về giá sách).
exports.readerFindOne = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findByIdForReader(req.params.id);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy sách."));
    }

    return res.send(result);
  } catch (error) {
    console.error("Find reader book error:", error);
    return next(new ApiError(500, "Lỗi khi tìm sách."));
  }
};

// Hàm readerFindByTitle (không trả về giá sách).
exports.readerFindByTitle = async (req, res, next) => {
  try {
    const { TenSach } = req.query;

    if (!TenSach) {
      return next(new ApiError(400, "Vui lòng nhập tên sách cần tìm."));
    }

    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findByTitleForReader(TenSach);

    return res.send(result);
  } catch (error) {
    console.error("Find reader book by title error:", error);
    return next(new ApiError(500, "Lỗi khi tìm kiếm sách."));
  }
};

// Hàm findWithDetails.
exports.findWithDetails = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.findWithDetails();

    return res.send(result);
  } catch (error) {
    console.error("Find book details error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thông tin chi tiết sách."));
  }
};

// Hàm updateStock (cập nhật số lượng sách).
exports.updateStock = async (req, res, next) => {
  try {
    const bookService = new BookService(MongoDB.client);
    const result = await bookService.updateStock(req.params.id, req.body);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy sách để cập nhật."));
    }

    return res.send({
      message: "Cập nhật số lượng sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Update book stock error:", error);
    return next(new ApiError(400, error.message || "Lỗi khi cập nhật số lượng sách."));
  }
};

// Hàm updateStatus (cập nhật tình trạng sách).
exports.updateStatus = async (req, res, next) => {
  try {
    const { TinhTrang } = req.body;

    if (!TinhTrang) {
      return next(new ApiError(400, "Tình trạng sách là bắt buộc."));
    }

    const bookService = new BookService(MongoDB.client);
    const result = await bookService.updateStatus(req.params.id, TinhTrang);

    if (!result) {
      return next(new ApiError(404, "Không tìm thấy sách để cập nhật."));
    }

    return res.send({
      message: "Cập nhật tình trạng sách thành công.",
      data: result,
    });
  } catch (error) {
    console.error("Update book status error:", error);
    return next(new ApiError(500, "Lỗi khi cập nhật tình trạng sách."));
  }
};
