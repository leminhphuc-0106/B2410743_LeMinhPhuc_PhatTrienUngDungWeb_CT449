const ApiError = require("../api_error");
const DashboardService = require("../services/dashboard.service");
const BorrowService = require("../services/borrow.service");
const MongoDB = require("../utils/mongodb.util");

// Hàm getOverview.
exports.getOverview = async (req, res, next) => {
  try {
    const dashboardService = new DashboardService(MongoDB.client);
    const overview = await dashboardService.getOverview();

    return res.send(overview);
  } catch (error) {
    console.error("Get dashboard overview error:", error);
    return next(new ApiError(500, "Lỗi khi lấy dữ liệu thống kê."));
  }
};

// Hàm getTopBorrowed (sách được mượn nhiều nhất trong N ngày).
exports.getTopBorrowed = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.getTopBorrowedBooks(
      req.query.days || 7,
      req.query.limit || 5
    );

    return res.send(result);
  } catch (error) {
    console.error("Get top borrowed error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thống kê sách mượn nhiều."));
  }
};

// Hàm getActivity (thống kê hoạt động mượn trả).
exports.getActivity = async (req, res, next) => {
  try {
    const borrowService = new BorrowService(MongoDB.client);
    const result = await borrowService.getActivityStats();

    return res.send(result);
  } catch (error) {
    console.error("Get borrow activity error:", error);
    return next(new ApiError(500, "Lỗi khi lấy thống kê hoạt động mượn trả."));
  }
};
