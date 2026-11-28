const { ObjectId } = require("mongodb");
const { removeUndefined } = require("../utils/mongo.util");

class PublisherService {
  // Hàm khởi tạo.
  constructor(client) {
    this.Publisher = client.db().collection("NhaXuatBan");
  }

// Hàm extractPublisherData.
  extractPublisherData(payload) {
    return removeUndefined({
      TenNXB: payload.TenNXB?.trim(),
      DiaChi: payload.DiaChi,
    });
  }

// Hàm create.
  async create(payload) {
    const publisher = this.extractPublisherData(payload);

    const existing = await this.Publisher.findOne({
      TenNXB: publisher.TenNXB,
    });

    if (existing) {
      return await this.update(existing.MaNXB, publisher);
    }

    publisher.MaNXB = new ObjectId();

    const result = await this.Publisher.insertOne(publisher);

    return { _id: result.insertedId, ...publisher };
  }

// Hàm find.
  async find(filter = {}) {
    return await this.Publisher.find(filter).toArray();
  }

// Hàm findByName.
  async findByName(name) {
    return await this.Publisher.find({
      TenNXB: { $regex: new RegExp(name, "i") },
    }).toArray();
  }

// Hàm findById.
  async findById(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Publisher.findOne({ MaNXB: new ObjectId(id) });
  }

// Hàm update.
  async update(id, payload) {
    if (!ObjectId.isValid(id)) return null;

    const update = this.extractPublisherData(payload);

    if (Object.keys(update).length === 0) {
      return await this.findById(id);
    }

    return await this.Publisher.findOneAndUpdate(
      { MaNXB: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
  }

// Hàm delete.
  async delete(id) {
    if (!ObjectId.isValid(id)) return null;

    return await this.Publisher.findOneAndDelete({
      MaNXB: new ObjectId(id),
    });
  }


// Hàm findAll.
  async findAll() {
    return await this.Publisher.find({}).toArray();
  }
}

module.exports = PublisherService;
