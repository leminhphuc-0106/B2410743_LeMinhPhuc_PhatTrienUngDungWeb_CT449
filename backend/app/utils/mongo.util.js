const { ObjectId } = require("mongodb");

// Chuyển đổi giá trị thành ObjectId nếu hợp lệ, ngược lại trả về null.
const toObjectId = (value) => {
  if (!value) return null;
  if (value instanceof ObjectId) return value;
  return ObjectId.isValid(value) ? new ObjectId(value) : null;
};

// Chuyển đổi giá trị thành Date nếu hợp lệ, ngược lại trả về undefined.
const toDate = (value) => {
  if (value instanceof Date) return value;
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
};

// Chuyển đổi giá trị thành Number nếu hợp lệ, ngược lại trả về undefined.
const toNumber = (value) => {
  if (value === undefined || value === null || value === "") return undefined;
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

// Loại bỏ các thuộc tính có giá trị undefined khỏi object.
const removeUndefined = (object) => {
  // Hàm callback xử lý từng phần tử.
  Object.keys(object).forEach((key) => {
    if (object[key] === undefined) delete object[key];
  });
  return object;
};

module.exports = { toObjectId, toDate, toNumber, removeUndefined };
