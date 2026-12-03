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

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const update = this.extractStaffData(payload);

    delete update.Password;

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndDelete({
      MSNV: new ObjectId(id),
    });
  }

// Hàm findAll.
  async findAll() {
    return await this.Staff.find({}).toArray();
  }

// Hàm setStatus (khóa / mở khóa tài khoản nhân viên).
  async setStatus(id, TrangThai) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id) },
      { $set: { TrangThai } },
      { returnDocument: "after" }
    );
  }

// Hàm changePassword (cập nhật mật khẩu đã băm).
  async changePassword(id, hashedPassword) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id) },
      { $set: { Password: hashedPassword } },
      { returnDocument: "after" }
    );
  }

// Hàm setRole (phân quyền nhân viên).
  async setRole(id, ChucVu) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Staff.findOneAndUpdate(
      { MSNV: new ObjectId(id) },
      { $set: { ChucVu } },
      { returnDocument: "after" }
    );
  }
}

module.exports = StaffService;
