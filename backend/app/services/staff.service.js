const { ObjectId } = require("mongodb");
const { removeUndefined } = require("../utils/mongo.util");

class StaffService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Staff = client.db().collection("NhanVien");
  }

// Hàm extractStaffData.
  extractStaffData(payload) {
    return removeUndefined({
      HoTenNV: payload.HoTenNV?.trim(),
      Email: payload.Email?.trim().toLowerCase(),
      Password: payload.Password,
      ChucVu: payload.ChucVu,
      Diachi: payload.Diachi,
      SoDienThoai: payload.SoDienThoai,
      HinhAnh: payload.HinhAnh ?? null,
    });
  }

// Hàm create.
  async create(payload) {
    const staff = this.extractStaffData(payload);

    staff.MSNV = new ObjectId();
    staff.TrangThai = "HoatDong";

    const result = await this.Staff.insertOne(staff);

    return { _id: result.insertedId, ...staff };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Staff.find(filter).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOne({ MSNV: new ObjectId(id) });
  }

// Hàm findByEmail.
  async findByEmail(Email) {
    if (!Email) return null;

    return await this.Staff.findOne({
      Email: Email.trim().toLowerCase(),
    });
  }

// Hàm findByName.
  async findByName(name) {
    return await this.Staff.find({
      HoTenNV: { $regex: name, $options: "i" },
    }).toArray();
  }

  async updatePhone(id, SoDienThoai) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id) },
      { $set: { SoDienThoai } },
      { returnDocument: "after" }
    );
  }

// Hàm findAll.
  async findAll() {
    return await this.Staff.find({}).toArray();
  }

// Hàm setStatus (khóa / mở khóa tài khoản nhân viên).
  async setStatus(id, TrangThai) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id), ChucVu: "staff" },
      { $set: { TrangThai } },
      { returnDocument: "after" }
    );
  }
}

module.exports = StaffService;
