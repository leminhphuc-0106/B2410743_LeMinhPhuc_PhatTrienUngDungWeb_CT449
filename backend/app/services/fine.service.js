const { ObjectId } = require("mongodb");
const { toObjectId, toDate, toNumber, removeUndefined } = require("../utils/mongo.util");

const DEFAULT_STATUS = "Chưa thanh toán";

class FineService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Fine = client.db().collection("PhieuPhat");
  }

// Hàm extractFineData.
  extractFineData(payload) {
    return removeUndefined({
      MaNV: toObjectId(payload.MaNV) ?? undefined,
      MaSach: toObjectId(payload.MaSach) ?? undefined,
      MaDocGia: toObjectId(payload.MaDocGia) ?? undefined,
      NgayPhat: toDate(payload.NgayPhat),
      LyDoPhat: payload.LyDoPhat,
      SoTienPhat: toNumber(payload.SoTienPhat),
      TrangThaiThanhToan: payload.TrangThaiThanhToan,
    });
  }

// Hàm create.
  async create(payload) {
    const fine = this.extractFineData(payload);

    fine.MaPhat = new ObjectId();

    if (fine.NgayPhat === undefined) fine.NgayPhat = new Date();
    if (fine.SoTienPhat === undefined) fine.SoTienPhat = 0;
    if (fine.TrangThaiThanhToan === undefined) {
      fine.TrangThaiThanhToan = DEFAULT_STATUS;
    }

    const result = await this.Fine.insertOne(fine);

    return { _id: result.insertedId, ...fine };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Fine.find(filter).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Fine.findOne({ MaPhat: new ObjectId(id) });
  }

// Hàm findByReaderId.
  async findByReaderId(MaDocGia) {
    const maDocGia = toObjectId(MaDocGia);

    if (!maDocGia) {
      throw new Error("Mã độc giả không hợp lệ");
    }

    return await this.find({ MaDocGia: maDocGia });
  }

// Hàm findByBookId.
  async findByBookId(MaSach) {
    const maSach = toObjectId(MaSach);

    if (!maSach) {
      throw new Error("Mã sách không hợp lệ");
    }

    return await this.find({ MaSach: maSach });
  }

// Hàm findByEmployeeId.
  async findByEmployeeId(MaNV) {
    const maNV = toObjectId(MaNV);

    if (!maNV) {
      throw new Error("Mã nhân viên không hợp lệ");
    }

    return await this.find({ MaNV: maNV });
  }

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const update = this.extractFineData(payload);

    delete update.MaPhat;

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Fine.findOneAndUpdate(
      { MaPhat: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Fine.findOneAndDelete({
      MaPhat: new ObjectId(id),
    });
  }

// Hàm findAll.
  async findAll() {
    return await this.Fine.aggregate([
      {
        $lookup: {
          from: "DocGia",
          localField: "MaDocGia",
          foreignField: "MaDocGia",
          as: "docGia",
        },
      },
      {
        $unwind: {
          path: "$docGia",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "Sach",
          localField: "MaSach",
          foreignField: "MaSach",
          as: "sach",
        },
      },
      {
        $unwind: {
          path: "$sach",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "NhanVien",
          localField: "MaNV",
          foreignField: "MSNV",
          as: "nhanVien",
        },
      },
      {
        $unwind: {
          path: "$nhanVien",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          MaPhat: 1,
          MaNV: 1,
          MaSach: 1,
          MaDocGia: 1,
          NgayPhat: 1,
          LyDoPhat: 1,
          SoTienPhat: 1,
          TrangThaiThanhToan: 1,
          HoLot: "$docGia.HoLot",
          Ten: "$docGia.Ten",
          Email: "$docGia.Email",
          DienThoai: "$docGia.DienThoai",
          TenSach: "$sach.TenSach",
          HoTenNV: "$nhanVien.HoTenNV",
        },
      },
      { $sort: { NgayPhat: -1 } },
    ]).toArray();
  }

// Hàm getTotalFineAmount.
  async getTotalFineAmount() {
    const result = await this.Fine.aggregate([
      {
        $group: {
          _id: null,
          totalAmount: { $sum: "$SoTienPhat" },
        },
      },
    ]).toArray();

    return result.length > 0 ? result[0].totalAmount : 0;
  }

// Hàm getUnpaidCount.
  async getUnpaidCount() {
    return await this.Fine.countDocuments({
      TrangThaiThanhToan: DEFAULT_STATUS,
    });
  }

// Hàm recordPayment (ghi nhận thanh toán).
  async recordPayment(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Fine.findOneAndUpdate(
      { MaPhat: new ObjectId(id) },
      { $set: { TrangThaiThanhToan: "Đã thanh toán", NgayThanhToan: new Date() } },
      { returnDocument: "after" }
    );
  }

// Hàm getSummary (tổng hợp phiếu phạt).
  async getSummary() {
    const result = await this.Fine.aggregate([
      {
        $group: {
          _id: "$TrangThaiThanhToan",
          count: { $sum: 1 },
          amount: { $sum: "$SoTienPhat" },
        },
      },
    ]).toArray();

    return result;
  }
}

module.exports = FineService;
