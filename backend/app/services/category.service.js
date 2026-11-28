const { ObjectId } = require("mongodb");
const { removeUndefined } = require("../utils/mongo.util");

class CategoryService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Category = client.db().collection("TheLoai");
  }

// Hàm extractCategoryData.
  extractCategoryData(payload) {
    return removeUndefined({
      TenTheLoai: payload.TenTheLoai?.trim(),
      MoTa: payload.MoTa,
    });
  }

// Hàm create.
  async create(payload) {
    const category = this.extractCategoryData(payload);

    const existing = await this.Category.findOne({
      TenTheLoai: category.TenTheLoai,
    });

    if (existing) {
      return await this.update(existing.MaTheLoai, category);
    }

    category.MaTheLoai = new ObjectId();

    const result = await this.Category.insertOne(category);

    return { _id: result.insertedId, ...category };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Category.find(filter).toArray();
  }

// Hàm findByName.
  async findByName(name) {
    return await this.Category.find({
      TenTheLoai: { $regex: new RegExp(name, "i") },
    }).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Category.findOne({ MaTheLoai: new ObjectId(id) });
  }

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const update = this.extractCategoryData(payload);

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Category.findOneAndUpdate(
      { MaTheLoai: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Category.findOneAndDelete({
      MaTheLoai: new ObjectId(id),
    });
  }


// Hàm findAll.
  async findAll() {
    return await this.Category.find({}).toArray();
  }
}

module.exports = CategoryService;
