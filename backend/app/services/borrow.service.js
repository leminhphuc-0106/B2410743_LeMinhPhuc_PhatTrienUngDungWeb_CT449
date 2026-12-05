const { toObjectId, toDate, removeUndefined } = require("../utils/mongo.util");

const BORROW_STATUS = {
  PENDING: "ChoDuyet",
  APPROVED: "DaDuyet",
  BORROWING: "DangMuon",
  RETURNED: "DaTra",
  REJECTED: "TuChoi",
};

const DEFAULT_LOAN_DAYS = 15;
const DEFAULT_RENEW_DAYS = 14;
const MAX_ACTIVE_BORROWS = 5;

class BorrowService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Borrow = client.db().collection("TheoDoiMuonSach");
    this.Book = client.db().collection("Sach");
    this.Reader = client.db().collection("DocGia");
    this.Counter = client.db().collection("Counters");
  }

  // Hàm requireObjectId.
  requireObjectId(value, fieldName) {
    const objectId = toObjectId(value);

    if (!objectId) {
      throw new Error(`${fieldName} không hợp lệ`);
    }

    return objectId;
  }

  // Hàm cộng ngày.
  addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }

  // Hàm extractBorrowData.
  extractBorrowData(payload) {
    const ngayMuon = payload.NgayMuon ? toDate(payload.NgayMuon) : new Date();

    if (!ngayMuon) {
      throw new Error("Ngày mượn không hợp lệ");
    }

    let ngayTra = null;

    if (payload.NgayTra !== undefined && payload.NgayTra !== null && payload.NgayTra !== "") {
      ngayTra = toDate(payload.NgayTra);

      if (!ngayTra) {
        throw new Error("Ngày trả không hợp lệ");
      }
    }

    return removeUndefined({
      MaDocGia: this.requireObjectId(payload.MaDocGia, "Mã độc giả"),
      MaSach: this.requireObjectId(payload.MaSach, "Mã sách"),
      MaNV: payload.MaNV ? this.requireObjectId(payload.MaNV, "Mã nhân viên") : undefined,
      NgayMuon: ngayMuon,
      NgayTra: ngayTra,
      NgayHenTra: payload.NgayHenTra ? toDate(payload.NgayHenTra) : undefined,
      TrangThai: payload.TrangThai,
    });
  }

  // Hàm countActiveBorrows (đếm số sách chưa trả của độc giả).
  async countActiveBorrows(MaDocGia, excludeMaTheoDoi = null) {
    const filter = {
      MaDocGia,
      NgayTra: null,
      TrangThai: {
        $in: [BORROW_STATUS.PENDING, BORROW_STATUS.APPROVED, BORROW_STATUS.BORROWING],
      },
    };

    if (excludeMaTheoDoi !== null && excludeMaTheoDoi !== undefined) {
      filter.MaTheoDoi = { $ne: excludeMaTheoDoi };
    }

    return await this.Borrow.countDocuments(filter);
  }

  // Hàm assertCanBorrow (kiểm tra giới hạn mượn tối đa).
  async assertCanBorrow(MaDocGia, excludeMaTheoDoi = null) {
    const activeCount = await this.countActiveBorrows(MaDocGia, excludeMaTheoDoi);

    if (activeCount >= MAX_ACTIVE_BORROWS) {
      throw new Error(
        `Mỗi độc giả chỉ được mượn tối đa ${MAX_ACTIVE_BORROWS} cuốn cùng lúc. Vui lòng trả bớt sách trước khi mượn thêm`
      );
    }
  }

  // Hàm getNextMaTheoDoi.
  async getNextMaTheoDoi() {
    const result = await this.Counter.findOneAndUpdate(
      { _id: "MaTheoDoi" },
      { $inc: { sequence_value: 1 } },
      { upsert: true, returnDocument: "after" }
    );

    return result.sequence_value;
  }

  // Hàm create (nhân viên lập phiếu mượn trực tiếp).
  async create(payload) {
    const borrow = this.extractBorrowData(payload);

    const reader = await this.Reader.findOne({ MaDocGia: borrow.MaDocGia });

    if (!reader) {
      throw new Error("Không tìm thấy độc giả");
    }

    const book = await this.Book.findOne({ MaSach: borrow.MaSach });

    if (!book) {
      throw new Error("Không tìm thấy sách");
    }

    if (!book.SoQuyenConLai || book.SoQuyenConLai < 1) {
      throw new Error("Sách hiện không còn bản để mượn");
    }

    if (!borrow.NgayTra) {
      await this.assertCanBorrow(borrow.MaDocGia);
    }

    borrow.MaTheoDoi = await this.getNextMaTheoDoi();
    borrow.TrangThai = borrow.TrangThai || (borrow.NgayTra ? BORROW_STATUS.RETURNED : BORROW_STATUS.BORROWING);

    if (!borrow.NgayHenTra) {
      borrow.NgayHenTra = this.addDays(borrow.NgayMuon, DEFAULT_LOAN_DAYS);
    }

    const result = await this.Borrow.insertOne(borrow);

    if (!borrow.NgayTra) {
      await this.Book.updateOne(
        { MaSach: borrow.MaSach },
        { $inc: { SoQuyenConLai: -1 } }
      );
    }

    return {
      acknowledged: result.acknowledged,
      insertId: result.insertedId,
      MaTheoDoi: borrow.MaTheoDoi,
    };
  }

  // Hàm requestBorrow (độc giả gửi yêu cầu mượn, chưa trừ kho).
  async requestBorrow(payload) {
    const borrow = this.extractBorrowData(payload);

    const reader = await this.Reader.findOne({ MaDocGia: borrow.MaDocGia });

    if (!reader) {
      throw new Error("Không tìm thấy độc giả");
    }

    if (reader.TrangThai && reader.TrangThai !== "HoatDong") {
      throw new Error("Tài khoản độc giả đang bị khóa");
    }

    const book = await this.Book.findOne({ MaSach: borrow.MaSach });

    if (!book) {
      throw new Error("Không tìm thấy sách");
    }

    if (!book.SoQuyenConLai || book.SoQuyenConLai < 1) {
      throw new Error("Sách hiện không còn bản để mượn");
    }

    await this.assertCanBorrow(borrow.MaDocGia);

    borrow.MaTheoDoi = await this.getNextMaTheoDoi();
    borrow.TrangThai = BORROW_STATUS.PENDING;
    borrow.NgayTra = null;
    borrow.NgayHenTra = this.addDays(borrow.NgayMuon, DEFAULT_LOAN_DAYS);

    const result = await this.Borrow.insertOne(borrow);

    return {
      acknowledged: result.acknowledged,
      insertId: result.insertedId,
      MaTheoDoi: borrow.MaTheoDoi,
    };
  }

  // Hàm approve (duyệt yêu cầu mượn).
  async approve(id, MaNV) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    if (borrow.TrangThai !== BORROW_STATUS.PENDING) {
      throw new Error("Chỉ có thể duyệt yêu cầu đang chờ");
    }

    const book = await this.Book.findOne({ MaSach: borrow.MaSach });

    if (!book || !book.SoQuyenConLai || book.SoQuyenConLai < 1) {
      throw new Error("Sách hiện không còn bản để mượn");
    }

    await this.assertCanBorrow(borrow.MaDocGia, maTheoDoi);

    const ngayMuon = borrow.NgayMuon ? new Date(borrow.NgayMuon) : new Date();
    const update = {
      TrangThai: BORROW_STATUS.BORROWING,
      NgayMuon: ngayMuon,
      NgayHenTra: borrow.NgayHenTra || this.addDays(ngayMuon, DEFAULT_LOAN_DAYS),
    };

    if (MaNV) {
      update.MaNV = this.requireObjectId(MaNV, "Mã nhân viên");
    }

    const result = await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi },
      { $set: update },
      { returnDocument: "after" }
    );

    await this.Book.updateOne(
      { MaSach: borrow.MaSach },
      { $inc: { SoQuyenConLai: -1 } }
    );

    return result;
  }

  // Hàm reject (từ chối yêu cầu mượn).
  async reject(id, LyDoTuChoi) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    if (borrow.TrangThai !== BORROW_STATUS.PENDING && borrow.TrangThaiGiaHan !== "ChoDuyet") {
      throw new Error("Không có yêu cầu nào đang chờ để từ chối");
    }

    const isRenew = borrow.TrangThaiGiaHan === "ChoDuyet";

    const update = isRenew
      ? { TrangThaiGiaHan: "TuChoi", LyDoTuChoiGiaHan: LyDoTuChoi }
      : { TrangThai: BORROW_STATUS.REJECTED, LyDoTuChoi };

    return await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi },
      { $set: update },
      { returnDocument: "after" }
    );
  }

  // Hàm requestRenew (độc giả gửi yêu cầu gia hạn).
  async requestRenew(id) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    if (borrow.NgayTra || borrow.TrangThai === BORROW_STATUS.RETURNED) {
      throw new Error("Sách đã được trả, không thể gia hạn");
    }

    if (borrow.TrangThaiGiaHan === "ChoDuyet") {
      throw new Error("Yêu cầu gia hạn đang chờ xử lý");
    }

    const base = borrow.NgayHenTra ? new Date(borrow.NgayHenTra) : new Date();

    return await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi },
      {
        $set: {
          TrangThaiGiaHan: "ChoDuyet",
          NgayHenTraMoi: this.addDays(base, DEFAULT_RENEW_DAYS),
        },
      },
      { returnDocument: "after" }
    );
  }

  // Hàm approveRenew (phê duyệt gia hạn).
  async approveRenew(id, NgayHenTraMoi) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    if (borrow.TrangThaiGiaHan !== "ChoDuyet") {
      throw new Error("Không có yêu cầu gia hạn đang chờ");
    }

    const base = borrow.NgayHenTra ? new Date(borrow.NgayHenTra) : new Date();
    const ngayHenTra =
      (NgayHenTraMoi && toDate(NgayHenTraMoi)) ||
      (borrow.NgayHenTraMoi ? new Date(borrow.NgayHenTraMoi) : this.addDays(base, DEFAULT_RENEW_DAYS));

    return await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi },
      {
        $set: {
          TrangThaiGiaHan: "DaDuyet",
          NgayHenTra: ngayHenTra,
          NgayGiaHan: new Date(),
        },
      },
      { returnDocument: "after" }
    );
  }

  // Hàm find.
  async find(filter = {}) {
    return await this.Borrow.find(filter).toArray();
  }

  // Hàm toMaTheoDoi.
  toMaTheoDoi(id) {
    const maTheoDoi = Number(id);
    return Number.isInteger(maTheoDoi) ? maTheoDoi : null;
  }

  // Hàm findById.
  async findById(id) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    return await this.Borrow.findOne({ MaTheoDoi: maTheoDoi });
  }

  // Hàm detailPipeline.
  detailPipeline(filter = {}) {
    return [
      { $match: filter },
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
          _id: 1,
          MaTheoDoi: 1,
          MaDocGia: 1,
          MaSach: 1,
          MaNV: 1,
          NgayMuon: 1,
          NgayTra: 1,
          NgayHenTra: 1,
          TrangThai: 1,
          TrangThaiGiaHan: 1,
          NgayHenTraMoi: 1,
          NgayGiaHan: 1,
          LyDoTuChoi: 1,
          LyDoTuChoiGiaHan: 1,
          HoLot: "$docGia.HoLot",
          Ten: "$docGia.Ten",
          Email: "$docGia.Email",
          DienThoai: "$docGia.DienThoai",
          TenSach: "$sach.TenSach",
          DonGia: "$sach.DonGia",
          HinhAnh: "$sach.HinhAnh",
          HoTenNV: "$nhanVien.HoTenNV",
        },
      },
      { $sort: { MaTheoDoi: -1 } },
    ];
  }

  // Hàm findWithDetails.
  async findWithDetails(filter = {}) {
    return await this.Borrow.aggregate(this.detailPipeline(filter)).toArray();
  }

  // Hàm findByReader.
  async findByReader(MaDocGia) {
    const maDocGia = toObjectId(MaDocGia);

    if (!maDocGia) {
      throw new Error("Mã độc giả không hợp lệ");
    }

    return await this.findWithDetails({ MaDocGia: maDocGia });
  }

  // Hàm findOverdue (các phiếu quá hạn chưa trả).
  async findOverdue() {
    const now = new Date();

    return await this.Borrow.aggregate(
      this.detailPipeline({
        NgayTra: null,
        NgayHenTra: { $lt: now },
        TrangThai: { $in: [BORROW_STATUS.BORROWING, BORROW_STATUS.APPROVED] },
      })
    ).toArray();
  }

  async returnBook(id, ngayTra = new Date()) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    if (borrow.NgayTra) return borrow;

    const returnDate = toDate(ngayTra);

    if (!returnDate) {
      throw new Error("Ngày trả không hợp lệ");
    }

    const result = await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi, NgayTra: null },
      { $set: { NgayTra: returnDate, TrangThai: BORROW_STATUS.RETURNED } },
      { returnDocument: "after" }
    );

    if (result) {
      await this.Book.updateOne(
        { MaSach: borrow.MaSach },
        { $inc: { SoQuyenConLai: 1 } }
      );
    }

    return result;
  }

  // Hàm update.
  async update(id, payload) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const update = {};

    if (payload.MaDocGia !== undefined) {
      update.MaDocGia = this.requireObjectId(payload.MaDocGia, "Mã độc giả");
    }

    if (payload.MaSach !== undefined) {
      update.MaSach = this.requireObjectId(payload.MaSach, "Mã sách");
    }

    if (payload.MaNV !== undefined) {
      update.MaNV = this.requireObjectId(payload.MaNV, "Mã nhân viên");
    }

    if (payload.NgayMuon !== undefined) {
      update.NgayMuon = toDate(payload.NgayMuon);

      if (!update.NgayMuon) {
        throw new Error("Ngày mượn không hợp lệ");
      }
    }

    if (payload.NgayHenTra !== undefined) {
      update.NgayHenTra = toDate(payload.NgayHenTra);

      if (!update.NgayHenTra) {
        throw new Error("Ngày hẹn trả không hợp lệ");
      }
    }

    if (payload.TrangThai !== undefined) {
      update.TrangThai = payload.TrangThai;
    }

    if (payload.NgayTra !== undefined) {
      update.NgayTra = payload.NgayTra ? toDate(payload.NgayTra) : null;

      if (payload.NgayTra && !update.NgayTra) {
        throw new Error("Ngày trả không hợp lệ");
      }
    }

    if (Object.keys(update).length === 0) {
      return await this.findById(maTheoDoi);
    }

    return await this.Borrow.findOneAndUpdate(
      { MaTheoDoi: maTheoDoi },
      { $set: update },
      { returnDocument: "after" }
    );
  }

  // Hàm delete.
  async delete(id) {
    const maTheoDoi = this.toMaTheoDoi(id);

    if (maTheoDoi === null) return null;

    const borrow = await this.findById(maTheoDoi);

    if (!borrow) return null;

    const result = await this.Borrow.findOneAndDelete({
      MaTheoDoi: maTheoDoi,
    });

    if (result && !borrow.NgayTra && borrow.TrangThai !== BORROW_STATUS.PENDING) {
      await this.Book.updateOne(
        { MaSach: borrow.MaSach },
        { $inc: { SoQuyenConLai: 1 } }
      );
    }

    return result;
  }

  // Hàm findAll.
  async findAll() {
    return await this.Borrow.find({}).toArray();
  }

  // Hàm getTopBorrowedBooks (thống kê sách mượn nhiều nhất trong N ngày).
  async getTopBorrowedBooks(days = 7, limit = 5) {
    const start = new Date();
    start.setDate(start.getDate() - (Number(days) || 7));
    start.setHours(0, 0, 0, 0);

    return await this.Borrow.aggregate([
      {
        $match: {
          NgayMuon: { $gte: start },
          TrangThai: { $ne: BORROW_STATUS.REJECTED },
        },
      },
      { $group: { _id: "$MaSach", total: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: Number(limit) || 5 },
      {
        $lookup: {
          from: "Sach",
          localField: "_id",
          foreignField: "MaSach",
          as: "sach",
        },
      },
      { $unwind: { path: "$sach", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          MaSach: "$_id",
          total: 1,
          TenSach: "$sach.TenSach",
        },
      },
    ]).toArray();
  }

  // Hàm getActivityStats (thống kê hoạt động mượn trả).
  async getActivityStats() {
    const now = new Date();

    const [total, returned, borrowing, pending, rejected, overdue, renewPending] =
      await Promise.all([
        this.Borrow.countDocuments(),
        this.Borrow.countDocuments({ TrangThai: BORROW_STATUS.RETURNED }),
        this.Borrow.countDocuments({ TrangThai: { $in: [BORROW_STATUS.BORROWING, BORROW_STATUS.APPROVED] }, NgayTra: null }),
        this.Borrow.countDocuments({ TrangThai: BORROW_STATUS.PENDING }),
        this.Borrow.countDocuments({ TrangThai: BORROW_STATUS.REJECTED }),
        this.Borrow.countDocuments({
          NgayTra: null,
          NgayHenTra: { $lt: now },
          TrangThai: { $in: [BORROW_STATUS.BORROWING, BORROW_STATUS.APPROVED] },
        }),
        this.Borrow.countDocuments({ TrangThaiGiaHan: "ChoDuyet" }),
      ]);

    return { total, returned, borrowing, pending, rejected, overdue, renewPending };
  }
}

BorrowService.BORROW_STATUS = BORROW_STATUS;

module.exports = BorrowService;
