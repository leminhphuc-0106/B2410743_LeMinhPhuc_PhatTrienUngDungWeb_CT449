# Website Quản lý Mượn Sách

Website quản lý thư viện gồm giao diện độc giả và cổng nghiệp vụ dành cho nhân viên, quản trị viên. Frontend Vue 3 giao tiếp với REST API viết bằng Express.js; dữ liệu được lưu trong MongoDB. API sử dụng JWT để xác thực và kiểm tra quyền theo vai trò.

Các vai trò hiện có:

- **Admin (`admin`):** quản trị tài khoản nhân viên và thực hiện các thao tác chỉ dành cho quản trị viên.
- **Nhân viên (`staff`):** xử lý nghiệp vụ thư viện trong cổng `/staff`.
- **Độc giả (`docgia`):** tra cứu sách, gửi yêu cầu mượn/gia hạn và xem thông tin cá nhân.

---

## 1. Mục tiêu đồ án

Hệ thống hiện cung cấp:

- Tra cứu, tìm kiếm và xem chi tiết sách; lọc sách theo thể loại.
- Gửi yêu cầu mượn/gia hạn và theo dõi phiếu mượn cá nhân.
- Cổng Admin/Staff để quản lý sách, danh mục, độc giả, đánh giá, phiếu mượn và phiếu phạt.
- Dashboard tổng quan và hồ sơ cá nhân cho nhân viên, quản trị viên.
- Kiểm tra quyền ở cả giao diện và các API có yêu cầu xác thực.

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | Vue 3, Vite, Vue Router, Axios |
| Backend | Node.js, Express.js |
| Cơ sở dữ liệu | MongoDB |
| Giao tiếp Frontend/Backend | RESTful API |
| Xác thực và phân quyền | JWT, RBAC |
| Băm mật khẩu | bcryptjs |

## 3. Cấu trúc dữ liệu

Cơ sở dữ liệu được thiết kế theo các collection tương ứng với những nhóm dữ liệu dưới đây. Các trường kiểu `ObjectId` được dùng để tham chiếu đến document ở collection khác.

### 3.1. `DocGia` – Độc giả

Lưu thông tin tài khoản và hồ sơ độc giả.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaDocGia` | ObjectId | Mã định danh độc giả |
| `HoLot` | String | Họ lót |
| `Ten` | String | Tên |
| `NgaySinh` | Date | Ngày sinh |
| `Phai` | String | Giới tính |
| `DiaChi` | String | Địa chỉ |
| `DienThoai` | String | Số điện thoại |
| `Email` | String | Email |
| `MatKhau` | String | Mật khẩu đã băm trước khi lưu |

### 3.2. `Sach` – Sách

Lưu thông tin các đầu sách trong thư viện.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaSach` | ObjectId | Mã định danh sách |
| `TenSach` | String | Tên sách |
| `DonGia` | Decimal | Đơn giá |
| `SoQuyen` | Number | Tổng số quyển |
| `SoQuyenConLai` | Number | Số quyển còn có thể cho mượn |
| `NamXuatBan` | Number | Năm xuất bản |
| `MaNXB` | ObjectId | Tham chiếu nhà xuất bản |
| `TacGia` | Number | Mã tác giả theo schema hiện tại |
| `MaTheLoai` | ObjectId | Tham chiếu thể loại |

### 3.3. `NhaXuatBan` – Nhà xuất bản

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaNXB` | ObjectId | Mã nhà xuất bản |
| `TenNXB` | String | Tên nhà xuất bản |
| `DiaChi` | String | Địa chỉ |

### 3.4. `TacGia` – Tác giả

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaTG` | Number | Mã tác giả |
| `TenTG` | String | Tên tác giả |
| `QuocTich` | String | Quốc tịch |

### 3.5. `TheLoai` – Thể loại

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaTheLoai` | ObjectId | Mã thể loại |
| `TenTheLoai` | String | Tên thể loại |
| `MoTa` | String | Mô tả thể loại |

### 3.6. `NhanVien` – Nhân viên

Lưu thông tin nhân viên quản lý hoạt động thư viện.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MSNV` | ObjectId | Mã nhân viên |
| `HoTenNV` | String | Họ tên nhân viên |
| `Password` | String | Mật khẩu đã băm trước khi lưu |
| `ChucVu` | String | Chức vụ |
| `Diachi` | String | Địa chỉ |
| `SoDienThoai` | String | Số điện thoại |

### 3.7. `TheoDoiMuonSach` – Theo dõi mượn sách

Lưu thông tin mượn và trả sách của độc giả.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaTheoDoi` | Number | Mã theo dõi mượn sách |
| `MaDocGia` | ObjectId | Tham chiếu độc giả |
| `MaSach` | ObjectId | Tham chiếu sách |
| `NgayMuon` | DateTime | Ngày mượn |
| `NgayTra` | DateTime | Ngày trả |
| `MaNV` | ObjectId | Tham chiếu nhân viên phụ trách |

### 3.8. `DanhGiaSach` – Đánh giá sách

Lưu đánh giá và nhận xét của độc giả đối với sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaDanhGia` | ObjectId | Mã đánh giá |
| `MaDocGia` | ObjectId | Tham chiếu độc giả |
| `MaSach` | ObjectId | Tham chiếu sách |
| `SoSao` | Number | Số sao đánh giá |
| `NhanXet` | Text | Nội dung nhận xét |
| `NgayDanhGia` | DateTime | Thời điểm đánh giá |

### 3.9. `PhieuPhat` – Phiếu phạt

Lưu thông tin xử lý vi phạm liên quan đến việc mượn sách.

| Trường | Kiểu dữ liệu | Mô tả |
|---|---|---|
| `MaPhat` | ObjectId | Mã phiếu phạt |
| `MaNV` | ObjectId | Tham chiếu nhân viên |
| `MaSach` | ObjectId | Tham chiếu sách |
| `MaDocGia` | ObjectId | Tham chiếu độc giả |
| `NgayPhat` | DateTime | Ngày lập phiếu phạt |
| `LyDoPhat` | String | Lý do phạt |
| `SoTienPhat` | Decimal | Số tiền phạt |
| `TrangThaiThanhToan` | String | Trạng thái thanh toán |

## 4. Quan hệ giữa các collection

Theo thiết kế dữ liệu hiện tại:

- Một độc giả có thể có nhiều bản ghi theo dõi mượn sách.
- Một sách có thể xuất hiện trong nhiều bản ghi theo dõi mượn sách.
- Một nhân viên có thể phụ trách nhiều giao dịch mượn – trả và phiếu phạt.
- Một sách tham chiếu đến nhà xuất bản và thể loại.
- Một tác giả có thể được liên kết với nhiều sách.
- Một độc giả có thể tạo nhiều đánh giá; mỗi đánh giá tham chiếu một sách.
- Một phiếu phạt tham chiếu độc giả, sách và nhân viên.

Các quan hệ trên được biểu diễn bằng những trường tham chiếu giữa các collection.

## 5. Phân quyền chức năng hệ thống

Backend xác thực JWT và phân quyền theo loại tài khoản, chức vụ. Giao diện Admin và Staff dùng chung các trang nghiệp vụ nhưng có những thao tác chỉ dành cho Admin.

| Chức năng | Admin | Nhân viên | Độc giả |
|---|---|---|---|
| Đăng ký tài khoản độc giả | — | — | ✅ |
| Đăng nhập | ✅ | ✅ | ✅ |
| Duyệt, tìm kiếm và xem chi tiết sách | ✅ | ✅ | ✅ |
| Thêm/sửa sách, cập nhật tồn kho và tình trạng | ✅ | ✅ | ❌ |
| Xóa sách | ✅ | ❌ | ❌ |
| Thêm/sửa thể loại, tác giả, nhà xuất bản | ✅ | ✅ | ❌ |
| Xóa thể loại, tác giả, nhà xuất bản | ✅ | ❌ | ❌ |
| Xem danh sách độc giả | ✅ | ✅ | ❌ |
| Khóa/mở khóa hoặc xóa độc giả | ✅ | ❌ | ❌ |
| Gửi yêu cầu mượn hoặc gia hạn | ❌ | ❌ | ✅ |
| Duyệt/từ chối yêu cầu và xác nhận trả sách | ✅ | ✅ | ❌ |
| Xem phiếu mượn | Tất cả | Tất cả | Chỉ của mình |
| Tạo/cập nhật phiếu phạt, ghi nhận thanh toán | ✅ | ✅ | ❌ |
| Xóa phiếu phạt hoặc phiếu mượn | ✅ | ❌ | ❌ |
| Gửi đánh giá sách | ✅ | ✅ | ✅ |
| Xóa đánh giá sách | ✅ | ❌ | ❌ |
| Xem dashboard và thống kê nghiệp vụ | ✅ | ✅ | ❌ |
| Xem hồ sơ cá nhân | ✅ | ✅ | ✅ |
| Cập nhật số điện thoại hồ sơ | Chỉ của mình | Chỉ của mình | — |
| Đổi mật khẩu | Không có chức năng | Không có chức năng | Không có chức năng |

### 5.1. Quyền quản trị tài khoản nhân viên

- Admin được tạo tài khoản `staff` và `admin`, xem danh sách và thông tin tài khoản nhân viên.
- Admin chỉ được khóa/mở khóa tài khoản có chức vụ `staff`.
- Admin không được sửa, xóa hoặc đổi chức vụ tài khoản Admin/nhân viên.
- Nhân viên không được truy cập chức năng quản lý tài khoản nhân viên.

### 5.2. Hồ sơ và mật khẩu

- Admin và nhân viên được xem hồ sơ của chính mình; chỉ được cập nhật số điện thoại.
- Độc giả xem hồ sơ cá nhân trên trang tài khoản.
- Hệ thống hiện không có chức năng đổi mật khẩu cho bất kỳ vai trò nào.

### 5.3. Giới hạn thao tác của nhân viên

Nhân viên không được khóa/mở khóa độc giả, xóa đánh giá, xóa sách, xóa dữ liệu danh mục, xóa phiếu mượn hoặc xóa phiếu phạt. Các quyền xóa và khóa được bảo vệ ở backend, không chỉ ẩn trên giao diện.

### 5.4. Bảo vệ tài khoản

- Mật khẩu được băm trước khi lưu.
- API yêu cầu đăng nhập kiểm tra JWT.
- Trạng thái tài khoản nhân viên được kiểm tra trên các yêu cầu có token; tài khoản bị khóa sẽ không tiếp tục truy cập được cổng nghiệp vụ.

## 6. Chức năng hiện có

### 6.1. Giao diện độc giả

- Đăng ký và đăng nhập bằng tài khoản độc giả.
- Duyệt, tìm kiếm, lọc và xem chi tiết sách.
- Gửi yêu cầu mượn sách và yêu cầu gia hạn.
- Xem phiếu mượn, tình trạng trả sách và khoản phạt cá nhân.
- Gửi đánh giá sách.
- Xem hồ sơ cá nhân.

### 6.2. Cổng Admin và Staff

Hai cổng có dashboard, hồ sơ cá nhân và các trang nghiệp vụ: quản lý sách, thể loại, tác giả, nhà xuất bản, độc giả, đánh giá, mượn – trả và phiếu phạt. Cả hai vai trò có thể thêm/cập nhật dữ liệu nghiệp vụ; các thao tác xóa, khóa tài khoản và quản lý nhân viên bị giới hạn theo bảng phân quyền ở mục 5.

Dashboard hiển thị các số liệu tổng quan, hoạt động mượn và sách được mượn nhiều. Hồ sơ nhân viên cho phép cập nhật số điện thoại của chính tài khoản đó.

### 6.3. Chức năng chưa có

Mã nguồn hiện chưa cung cấp chức năng đổi/đặt lại mật khẩu, xuất báo cáo Excel/PDF, gửi thông báo hệ thống, nhật ký hoạt động hoặc trang cấu hình thời hạn và mức phí phạt.

## 7. Cấu trúc thư mục

```text
backend/
├── app/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── services/
│   └── utils/
├── app.js
├── server.js
├── seedAdmin.js
└── package.json

frontend/
├── src/
│   ├── assets/
│   ├── components/
│   ├── composables/
│   ├── router/
│   ├── services/
│   ├── utils/
│   └── views/
└── package.json
```

## 8. API và xác thực

Backend mount các nhóm endpoint sau:

| Nhóm | Prefix |
|---|---|
| Độc giả và đăng nhập độc giả | `/api/readers` |
| Sách dành cho giao diện tra cứu | `/api/reader/books` |
| Nhân viên và đăng nhập nhân viên | `/api/employees` |
| Sách nghiệp vụ | `/api/books` |
| Tác giả | `/api/authors` |
| Thể loại | `/api/categories` |
| Nhà xuất bản | `/api/publishers` |
| Mượn – trả | `/api/borrowings` |
| Đánh giá | `/api/reviews` |
| Phiếu phạt | `/api/fines` |
| Dashboard | `/api/dashboard` |

Đăng nhập độc giả tại `/api/readers/login`, nhân viên/admin tại `/api/employees/login`; đăng ký độc giả tại `/api/readers/register`. Các API cần xác thực nhận JWT qua header `Authorization: Bearer <token>`. Backend dùng `verifyToken`, `verifyEmployee` và `verifyAdmin` để bảo vệ các thao tác tương ứng.

## 9. Cài đặt và chạy dự án

### Yêu cầu

- Node.js 22.18.x hoặc 24.12 trở lên và npm (theo yêu cầu của frontend).
- MongoDB chạy local hoặc MongoDB Atlas.

### Backend

```bash
cd backend
npm install
```

Sao chép `backend/.env.example` thành `backend/.env` và cấu hình:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/book_borrowing
JWT_SECRET=replace_with_a_private_secret
```

Khởi chạy API:

```bash
npm run dev
```

Có thể chạy `npm run seed` để tạo tài khoản Admin khởi tạo. Trước khi triển khai hoặc chia sẻ môi trường, hãy thay đổi thông tin khởi tạo trong `backend/seedAdmin.js`; không dùng thông tin mặc định ở môi trường thật.

### Frontend

Mở terminal khác:

```bash
cd frontend
npm install
npm run dev
```

Frontend mặc định gọi API tại `http://localhost:5000`. Nếu backend chạy ở địa chỉ khác, tạo `frontend/.env` với `VITE_API_BASE_URL` là địa chỉ gốc của backend (không thêm `/api`), ví dụ:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Build production:

```bash
npm run build
```

## 10. Lưu ý về phạm vi hiện tại

- Admin và Staff dùng chung nhiều trang nghiệp vụ, nhưng backend chỉ cho Admin thực hiện các thao tác được đánh dấu riêng, như xóa dữ liệu hoặc khóa tài khoản.
- Nhân viên bị khóa sẽ không sử dụng tiếp được các API có xác thực sau khi trạng thái khóa được lưu.
- Độc giả gửi yêu cầu mượn/gia hạn; nhân viên hoặc Admin xử lý yêu cầu. Nhân viên không tự lập phiếu mượn từ giao diện quản trị.
- Một số API tra cứu công khai không yêu cầu JWT. Quyền của từng endpoint được khai báo trực tiếp trong các tệp `backend/app/routes`; cần kiểm tra route tương ứng khi mở rộng API.

## 11. Trạng thái dự án

Ứng dụng hiện có frontend Vue 3, REST API Express.js và cơ sở dữ liệu MongoDB. Các luồng chính gồm tra cứu sách, mượn/gia hạn, đánh giá sách, xử lý nghiệp vụ thư viện và phân quyền ba vai trò Admin, Staff, Reader như mô tả trong tài liệu này.