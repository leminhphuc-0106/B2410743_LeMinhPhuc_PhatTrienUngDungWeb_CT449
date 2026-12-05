const { ObjectId } = require("mongodb");
const { toObjectId, toNumber, removeUndefined } = require("../utils/mongo.util");

class BookService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Book = client.db().collection("Sach");
    this.Borrow = client.db().collection("TheoDoiMuonSach");
  }

// Hàm extractBookData.
  extractBookData(payload) {
    return removeUndefined({
      TenSach: payload.TenSach?.trim(),
      DonGia: toNumber(payload.DonGia),
      SoQuyen: toNumber(payload.SoQuyen),
      SoQuyenConLai: toNumber(payload.SoQuyenConLai),
      NamXuatBan: toNumber(payload.NamXuatBan),
      MaNXB: toObjectId(payload.MaNXB) ?? undefined,
      TacGia: toNumber(payload.TacGia),
      MaTheLoai: toObjectId(payload.MaTheLoai) ?? undefined,
      HinhAnh: payload.HinhAnh ?? null,
      TinhTrang: payload.TinhTrang,
    });
  }

// Hàm create.
  async create(payload) {
    const book = this.extractBookData(payload);

    delete book.SoQuyenConLai;

    if (book.DonGia === undefined) book.DonGia = 0;
    if (book.SoQuyen === undefined) book.SoQuyen = 1;
    if (book.SoQuyen < 0) {
      throw new Error("Số quyển không được âm.");
    }

    book.SoQuyenConLai = book.SoQuyen;
    book.MaSach = new ObjectId();

    const result = await this.Book.insertOne(book);

    return { _id: result.insertedId, ...book };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Book.find(filter).toArray();
  }

// Hàm findByTitle.
  async findByTitle(TenSach) {
    return await this.find({
      TenSach: { $regex: new RegExp(TenSach, "i") },
    });
  }

// Hàm detailPipeline.
  detailPipeline(filter = {}) {
    return [
      { $match: filter },
      {
        $lookup: {
          from: "NhaXuatBan",
          localField: "MaNXB",
          foreignField: "MaNXB",
          as: "nhaXuatBan",
        },
      },
      {
        $unwind: {
          path: "$nhaXuatBan",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "TheLoai",
          localField: "MaTheLoai",
          foreignField: "MaTheLoai",
          as: "theLoai",
        },
      },
      {
        $unwind: {
          path: "$theLoai",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $lookup: {
          from: "TacGia",
          localField: "TacGia",
          foreignField: "MaTG",
          as: "tacGia",
        },
      },
      {
        $unwind: {
          path: "$tacGia",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          MaSach: 1,
          TenSach: 1,
          DonGia: 1,
          SoQuyen: 1,
          SoQuyenConLai: 1,
          NamXuatBan: 1,
          MaNXB: 1,
          TacGia: 1,
          MaTheLoai: 1,
          HinhAnh: 1,
          TinhTrang: 1,
          TenNXB: "$nhaXuatBan.TenNXB",
          TenTheLoai: "$theLoai.TenTheLoai",
          TenTG: "$tacGia.TenTG",
        },
      },
    ];
  }

// Hàm readerPipeline (không trả về giá sách).
  readerPipeline(filter = {}) {
    return [...this.detailPipeline(filter), { $project: { DonGia: 0 } }];
  }

// Hàm findAllForReader.
  async findAllForReader(MaTheLoai) {
    const filter = {};

    if (MaTheLoai) {
      const maTheLoai = toObjectId(MaTheLoai);

      if (!maTheLoai) {
        throw new Error("Mã thể loại không hợp lệ.");
      }

      filter.MaTheLoai = maTheLoai;
    }

    return await this.Book.aggregate(this.readerPipeline(filter)).toArray();
  }

// Hàm findByIdForReader.
  async findByIdForReader(id) {
    if (!ObjectId.isValid(id)) return null;

    const result = await this.Book.aggregate(
      this.readerPipeline({ MaSach: new ObjectId(id) })
    ).toArray();

    return result[0] || null;
  }

// Hàm findByTitleForReader.
  async findByTitleForReader(TenSach) {
    return await this.Book.aggregate(
      this.readerPipeline({
        TenSach: { $regex: new RegExp(TenSach, "i") },
      })
    ).toArray();
  }

// Hàm pipeline sách nổi bật (ưu tiên sách có nhiều lượt mượn).
  featuredPipeline(limit = 12) {
    const safeLimit = Math.max(1, Number(limit) || 12);

    return [
      ...this.detailPipeline({}),
      {
        $lookup: {
          from: "TheoDoiMuonSach",
          let: { maSach: "$MaSach" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$MaSach", "$$maSach"] },
                TrangThai: { $ne: "TuChoi" },
              },
            },
            { $count: "total" },
          ],
          as: "borrowStat",
        },
      },
      {
        $addFields: {
          totalBorrows: {
            $ifNull: [{ $arrayElemAt: ["$borrowStat.total", 0] }, 0],
          },
        },
      },
      { $sort: { totalBorrows: -1, MaSach: 1 } },
      { $limit: safeLimit },
      { $project: { DonGia: 0, borrowStat: 0 } },
    ];
  }

// Hàm findAllFeaturedForReader (sách nổi bật, không trả về giá sách).
  async findAllFeaturedForReader(limit = 12) {
    return await this.Book.aggregate(this.featuredPipeline(limit)).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    const result = await this.Book.aggregate(
      this.detailPipeline({ MaSach: new ObjectId(id) })
    ).toArray();

    return result[0] || null;
  }

// Hàm getBorrowedCount (số quyển đang được mượn, không thể giảm tổng dưới mức này).
  getBorrowedCount(book) {
    const total = Number(book?.SoQuyen) || 0;
    const remaining = Number(book?.SoQuyenConLai) || 0;

    return Math.max(0, total - remaining);
  }

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const book = await this.Book.findOne({ MaSach: new ObjectId(id) });

    if (!book) return null;

    const update = this.extractBookData(payload);

    delete update.SoQuyenConLai;

    if (update.SoQuyen !== undefined) {
      const borrowed = this.getBorrowedCount(book);

      if (update.SoQuyen < 0) {
        throw new Error("Số quyển không được âm.");
      }

      if (update.SoQuyen < borrowed) {
        throw new Error(`Số quyển tối đa không được nhỏ hơn số đang mượn (${borrowed}).`);
      }

      update.SoQuyenConLai = update.SoQuyen - borrowed;
    }

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Book.findOneAndUpdate(
      { MaSach: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) {
      throw new Error("ID không hợp lệ.");
    }

    const maSach = new ObjectId(id);

    const borrowed = await this.Borrow.findOne({ MaSach: maSach });

    if (borrowed) {
      throw new Error("Không thể xóa sách vì đã được mượn.");
    }

    const result = await this.Book.findOneAndDelete({ MaSach: maSach });

    if (!result) {
      throw new Error("Không tìm thấy sách để xóa.");
    }

    return result;
  }

// Hàm updateStock (cập nhật tổng số quyển, số còn lại được tính tự động).
  async updateStock(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const book = await this.Book.findOne({ MaSach: new ObjectId(id) });

    if (!book) return null;

    const SoQuyen = toNumber(payload.SoQuyen);

    if (SoQuyen === undefined) {
      throw new Error("Số quyển không hợp lệ.");
    }

    if (SoQuyen < 0) {
      throw new Error("Số quyển không được âm.");
    }

    const borrowed = this.getBorrowedCount(book);

    if (SoQuyen < borrowed) {
      throw new Error(`Số quyển tối đa không được nhỏ hơn số đang mượn (${borrowed}).`);
    }

    return await this.Book.findOneAndUpdate(
      { MaSach: new ObjectId(id) },
      { $set: { SoQuyen, SoQuyenConLai: SoQuyen - borrowed } },
      { returnDocument: "after" }
    );
  }

// Hàm updateStatus (cập nhật tình trạng sách).
  async updateStatus(id, TinhTrang) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Book.findOneAndUpdate(
      { MaSach: new ObjectId(id) },
      { $set: { TinhTrang } },
      { returnDocument: "after" }
    );
  }

// Hàm findAll.
  async findAll(MaTheLoai) {
    const filter = {};

    if (MaTheLoai) {
      const maTheLoai = toObjectId(MaTheLoai);

      if (!maTheLoai) {
        throw new Error("Mã thể loại không hợp lệ.");
      }

      filter.MaTheLoai = maTheLoai;
    }

    return await this.Book.aggregate(this.detailPipeline(filter)).toArray();
  }

// Hàm findWithDetails.
  async findWithDetails(filter = {}) {
    return await this.Book.aggregate(this.detailPipeline(filter)).toArray();
  }
}

module.exports = BookService;
