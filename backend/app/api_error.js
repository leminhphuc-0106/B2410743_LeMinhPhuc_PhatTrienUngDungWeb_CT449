class ApiError extends Error {
  // Hàm khởi tạo.
  constructor(statusCode, message) {
    super();
    this.statusCode = statusCode;
    this.message = message;
  }
}
module.exports = ApiError;
