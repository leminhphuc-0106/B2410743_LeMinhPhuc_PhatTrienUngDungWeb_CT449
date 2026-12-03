const { ObjectId } = require("mongodb");
const { toDate, removeUndefined } = require("../utils/mongo.util");

class ReaderService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Reader = client.db().collection("DocGia");
  }

// Hàm extractReaderData.
  extractReaderData(payload) {
    return removeUndefined({
      HoLot: payload.HoLot?.trim(),
      Ten: payload.Ten?.trim(),
      NgaySinh: toDate(payload.NgaySinh),
      Phai: payload.Phai,
      DiaChi: payload.DiaChi,
      DienThoai: payload.DienThoai,
      Email: payload.Email?.trim().toLowerCase(),
      MatKhau: payload.MatKhau,
      HinhAnh: payload.HinhAnh ?? null,
    });
  }

// Hàm create.
  async create(payload) {
    const reader = this.extractReaderData(payload);

    reader.MaDocGia = new ObjectId();
    reader.TrangThai = "HoatDong";

    const result = await this.Reader.insertOne(reader);

    return { _id: result.insertedId, ...reader };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Reader.find(filter).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Reader.findOne({ MaDocGia: new ObjectId(id) });
  }

// Hàm findByEmail.
  async findByEmail(Email) {
    if (!Email) return null;

    return await this.Reader.findOne({
      Email: Email.trim().toLowerCase(),
    });
  }

// Hàm findByName.
  async findByName(name) {
    return await this.Reader.find({
      $or: [
        { HoLot: { $regex: name, $options: "i" } },
        { Ten: { $regex: name, $options: "i" } },
      ],
    }).toArray();
  }

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const update = this.extractReaderData(payload);

    delete update.MatKhau;

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Reader.findOneAndUpdate(
      { MaDocGia: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Reader.findOneAndDelete({
      MaDocGia: new ObjectId(id),
    });
  }

// Hàm findAll.
  async findAll() {
    return await this.Reader.find({}).toArray();
  }

// Hàm setStatus (khóa / mở khóa tài khoản độc giả).
  async setStatus(id, TrangThai) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Reader.findOneAndUpdate(
      { MaDocGia: new ObjectId(id) },
      { $set: { TrangThai } },
      { returnDocument: "after" }
    );
  }

// Hàm changePassword (cập nhật mật khẩu đã băm).
  async changePassword(id, hashedPassword) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Reader.findOneAndUpdate(
      { MaDocGia: new ObjectId(id) },
      { $set: { MatKhau: hashedPassword } },
      { returnDocument: "after" }
    );
  }
}

module.exports = ReaderService;
