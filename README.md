# Website Quản lý Mượn Sách

Website hỗ trợ quản lý hoạt động mượn và trả sách trong thư viện. Hệ thống được xây dựng theo mô hình Client–Server, sử dụng cơ chế phân quyền RBAC (Role-Based Access Control) với ba vai trò chính: Quản trị viên (ADMIN), Nhân viên (STAFF) và Độc giả (READER).

**Công nghệ sử dụng:**
- **Frontend:** Vue.js
- **Backend:** Node.js + Express.js
- **Database:** MongoDB

> README này được xây dựng dựa trên schema dữ liệu hiện tại và định hướng chức năng của đồ án. Những chức năng hoặc quy tắc nghiệp vụ chưa được thể hiện trong schema được ghi nhận là định hướng triển khai, không mặc định là đã hoàn thiện.

---

## 1. Mục tiêu đồ án

Xây dựng website hỗ trợ thư viện quản lý thông tin độc giả, sách, tác giả, thể loại, nhà xuất bản và nhân viên; đồng thời hỗ trợ theo dõi quá trình mượn – trả sách, đánh giá sách và xử lý phiếu phạt.

Hệ thống hướng đến các mục tiêu:

- Quản lý tập trung dữ liệu sách và thông tin độc giả.
- Hỗ trợ nhân viên thực hiện các nghiệp vụ mượn – trả sách.
- Cho phép độc giả tra cứu sách và theo dõi hoạt động mượn sách cá nhân.
- Quản lý các khoản phí phạt và tình trạng thanh toán.
- Phân quyền truy cập theo vai trò nhằm đảm bảo an toàn dữ liệu.
- Cung cấp thống kê và báo cáo phục vụ công tác quản lý thư viện.

## 2. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | Vue.js |
| Backend | Node.js, Express.js |
| Cơ sở dữ liệu | MongoDB |
| Giao tiếp Frontend/Backend | RESTful API |
| Xác thực và phân quyền | JWT, RBAC (định hướng triển khai) |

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

## 5. Phân quyền chức năng hệ thống (RBAC)

Hệ thống sử dụng mô hình RBAC (Role-Based Access Control) để kiểm soát quyền truy cập và thao tác dữ liệu.

Ba vai trò chính:

| Role | Tên vai trò | Mô tả |
|---|---|---|
| `ADMIN` | Quản trị viên | Quản lý toàn bộ hệ thống, tài khoản, dữ liệu và cấu hình nghiệp vụ |
| `STAFF` | Nhân viên | Thực hiện các nghiệp vụ quản lý sách, độc giả và xử lý hoạt động mượn – trả |
| `READER` | Độc giả | Tra cứu sách, gửi yêu cầu mượn và quản lý các hoạt động mượn sách cá nhân |

### 5.1. Bảng phân quyền tổng quan

Quy ước:
- ✅: Được phép thực hiện.
- ❌: Không được phép thực hiện.
- Chỉ của mình: Chỉ được truy cập dữ liệu thuộc tài khoản hiện tại.
- Giới hạn: Chỉ được xuất báo cáo trong phạm vi nghiệp vụ được giao.

| STT | Nhóm chức năng | Chức năng | ADMIN | STAFF | READER |
|---|---|---|---|---|---|
| **A** | **Quản lý hệ thống** | | | | |
| 1 | Tài khoản | Xem danh sách tài khoản | ✅ | ❌ | ❌ |
| 2 | Tài khoản | Tạo tài khoản nhân viên | ✅ | ❌ | ❌ |
| 3 | Tài khoản | Chỉnh sửa tài khoản nhân viên | ✅ | ❌ | ❌ |
| 4 | Tài khoản | Khóa / mở khóa tài khoản | ✅ | ❌ | ❌ |
| 5 | Tài khoản | Phân quyền người dùng | ✅ | ❌ | ❌ |
| 6 | Tài khoản | Cập nhật thông tin cá nhân | ✅ | ✅ | ✅ |
| **B** | **Quản lý sách** | | | | |
| 7 | Sách | Xem danh sách sách | ✅ | ✅ | ✅ |
| 8 | Sách | Thêm sách mới | ✅ | ✅ | ❌ |
| 9 | Sách | Chỉnh sửa thông tin sách | ✅ | ✅ | ❌ |
| 10 | Sách | Xóa sách | ✅ | ❌ | ❌ |
| 11 | Sách | Cập nhật số lượng sách | ✅ | ✅ | ❌ |
| 12 | Sách | Cập nhật tình trạng sách | ✅ | ✅ | ❌ |
| 13 | Sách | Tra cứu, tìm kiếm sách | ✅ | ✅ | ✅ |
| **C** | **Quản lý danh mục** | | | | |
| 14 | Thể loại | Xem danh sách thể loại | ✅ | ✅ | ✅ |
| 15 | Thể loại | Thêm / sửa thể loại | ✅ | ✅ | ❌ |
| 16 | Thể loại | Xóa thể loại | ✅ | ❌ | ❌ |
| 17 | Tác giả | Xem danh sách tác giả | ✅ | ✅ | ✅ |
| 18 | Tác giả | Thêm / sửa tác giả | ✅ | ✅ | ❌ |
| 19 | Tác giả | Xóa tác giả | ✅ | ❌ | ❌ |
| 20 | Nhà xuất bản | Xem danh sách nhà xuất bản | ✅ | ✅ | ✅ |
| 21 | Nhà xuất bản | Thêm / sửa nhà xuất bản | ✅ | ✅ | ❌ |
| 22 | Nhà xuất bản | Xóa nhà xuất bản | ✅ | ❌ | ❌ |
| **D** | **Quản lý độc giả** | | | | |
| 23 | Độc giả | Xem danh sách độc giả | ✅ | ✅ | ❌ |
| 24 | Độc giả | Xem thông tin cá nhân | ✅ | ✅ | ✅ |
| 25 | Độc giả | Chỉnh sửa thông tin độc giả | ❌  | ❌ | Chỉ của mình |
| 26 | Độc giả | Khóa / mở khóa độc giả | ✅ | ❌ | ❌ |
| 27 | Độc giả | Xem lịch sử mượn cá nhân | ❌ | ❌ | Chỉ của mình |
| **E** | **Quản lý mượn – trả** | | | | |
| 28 | Mượn sách | Gửi yêu cầu mượn sách | ❌ | ❌ | ✅ |
| 29 | Mượn sách | Xem yêu cầu mượn | ✅ | ✅ | Chỉ của mình |
| 30 | Mượn sách | Duyệt / từ chối yêu cầu mượn | ✅ | ✅ | ❌ |
| 31 | Mượn sách | Lập phiếu mượn | ✅ | ✅ | ❌ |
| 32 | Mượn sách | Xác nhận bàn giao sách | ✅ | ✅ | ❌ |
| 33 | Trả sách | Xác nhận trả sách | ✅ | ✅ | ❌ |
| 34 | Trả sách | Gia hạn mượn sách | ❌ | ❌ | Gửi yêu cầu |
| 35 | Trả sách | Phê duyệt gia hạn | ✅ | ✅ | ❌ |
| 36 | Trả sách | Theo dõi sách quá hạn | ✅ | ✅ | Chỉ của mình |
| **F** | **Quản lý vi phạm** | | | | |
| 37 | Vi phạm | Ghi nhận sách hỏng / mất | ✅ | ✅ | ❌ |
| 38 | Vi phạm | Ghi nhận trả sách quá hạn | ✅ | ✅ | ❌ |
| 39 | Phí phạt | Thiết lập mức phí phạt | ✅ | ❌ | ❌ |
| 40 | Phí phạt | Tính phí phạt | ✅ | ✅ | ❌ |
| 41 | Phí phạt | Ghi nhận thanh toán | ✅ | ✅ | ❌ |
| 42 | Phí phạt | Xem phí phạt cá nhân | ❌ | ❌ | ✅ |
| **G** | **Thống kê và báo cáo** | | | | |
| 43 | Báo cáo | Thống kê sách được mượn nhiều nhất trong 7 ngày | ✅ | ✅ | ❌ |
| 44 | Báo cáo | Thống kê hoạt động mượn – trả | ✅ | ✅ | ❌ |
| 45 | Báo cáo | Xuất báo cáo Excel / PDF | ✅ | Giới hạn | ❌ |


### 5.2. Quy định quyền của ADMIN – Quản trị viên

Quản trị viên chịu trách nhiệm quản lý và giám sát toàn bộ hệ thống.

Các quyền chính:

- Quản lý tài khoản nhân viên và phân quyền người dùng.
- Quản lý toàn bộ thông tin sách, thể loại, tác giả và nhà xuất bản.
- Thêm, chỉnh sửa, xóa mềm và khôi phục dữ liệu.
- Quản lý thông tin độc giả và trạng thái tài khoản.
- Theo dõi toàn bộ hoạt động mượn – trả sách.
- Duyệt yêu cầu mượn và gia hạn sách.
- Thiết lập quy định mượn sách, thời hạn và phí phạt.
- Xem báo cáo, thống kê và nhật ký hoạt động hệ thống.
- Quản lý cấu hình và các quy tắc nghiệp vụ của thư viện.

### 5.3. Quy định quyền của STAFF – Nhân viên

Nhân viên chịu trách nhiệm thực hiện các nghiệp vụ vận hành thư viện hằng ngày.

Các quyền chính:

- Tra cứu, thêm và chỉnh sửa thông tin sách.
- Quản lý số lượng và tình trạng bản sao sách.
- Thêm, chỉnh sửa thể loại, tác giả và nhà xuất bản.
- Quản lý thông tin độc giả.
- Tiếp nhận và xử lý yêu cầu mượn sách.
- Lập phiếu mượn, xác nhận bàn giao và trả sách.
- Tiếp nhận và phê duyệt yêu cầu gia hạn.
- Ghi nhận sách hỏng, mất và các trường hợp quá hạn.
- Tính phí phạt và ghi nhận thanh toán.
- Xem thống kê nghiệp vụ phục vụ công việc.
- Xuất báo cáo trong phạm vi nghiệp vụ được giao.

**Giới hạn quyền:**

- Không được quản lý tài khoản nhân viên.
- Không được thay đổi phân quyền người dùng.
- Không được xóa hoặc khôi phục dữ liệu danh mục.
- Không được thay đổi cấu hình hệ thống và mức phí phạt.
- Không được truy cập nhật ký quản trị.
- Không được xem dữ liệu cá nhân không thuộc phạm vi nghiệp vụ được giao.

### 5.4. Quy định quyền của READER – Độc giả

Độc giả sử dụng hệ thống để tra cứu và thực hiện các hoạt động mượn – trả sách.

Các quyền chính:

- Đăng ký và đăng nhập tài khoản.
- Xem, cập nhật thông tin cá nhân.
- Tra cứu và tìm kiếm sách theo tên, tác giả, thể loại, nhà xuất bản.
- Xem thông tin chi tiết và tình trạng còn sách.
- Gửi yêu cầu mượn sách.
- Theo dõi trạng thái yêu cầu mượn.
- Xem danh sách sách đang mượn.
- Gửi yêu cầu gia hạn sách.
- Theo dõi lịch sử mượn – trả.
- Theo dõi thời hạn trả và các khoản phí phạt.
- Xem thông báo từ thư viện.
- Đánh giá và nhận xét sách.

**Giới hạn quyền:**

- Chỉ được truy cập và thao tác trên dữ liệu cá nhân.
- Không được trực tiếp thay đổi dữ liệu sách.
- Không được chỉnh sửa thông tin độc giả khác.
- Không được xác nhận các giao dịch mượn – trả.
- Không được tự ý thay đổi phí phạt hoặc trạng thái thanh toán.
- Không được truy cập các chức năng quản trị và thống kê nội bộ.

### 5.5. Nguyên tắc bảo mật và phân quyền

1. **Phân quyền tại Backend:** Mọi API cần kiểm tra quyền truy cập, không chỉ ẩn chức năng trên giao diện Frontend.
2. **Nguyên tắc quyền tối thiểu:** Mỗi Role chỉ được cấp những quyền cần thiết để thực hiện nhiệm vụ.
3. **Bảo vệ dữ liệu cá nhân:** READER chỉ được xem và thao tác trên dữ liệu thuộc tài khoản của mình. Backend phải kiểm tra quyền sở hữu dữ liệu.
4. **Không xóa dữ liệu giao dịch:** Phiếu mượn, phiếu trả và lịch sử thanh toán cần được bảo toàn để phục vụ đối chiếu.
5. **Xóa mềm dữ liệu:** Các dữ liệu sách, tác giả, nhà xuất bản nên được ưu tiên xóa mềm khi không còn được sử dụng.
6. **Ghi nhận lịch sử:** Các thao tác quan trọng như thêm, sửa sách, duyệt mượn, xác nhận trả và ghi nhận phí phạt cần lưu người thực hiện và thời gian thao tác.
7. **Kiểm tra ràng buộc dữ liệu:** Không cho phép xóa danh mục đang được sách hoặc giao dịch tham chiếu.
8. **Bảo vệ tài khoản:** Mật khẩu phải được băm trước khi lưu. Token xác thực cần được kiểm tra khi truy cập các API yêu cầu đăng nhập.

## 6. Chức năng chính của hệ thống

Các nhóm chức năng được tổng hợp từ schema dữ liệu và bảng phân quyền RBAC.

### 6.1. Quản lý tài khoản và xác thực

- Đăng ký tài khoản độc giả.
- Đăng nhập và đăng xuất.
- Cập nhật thông tin cá nhân.
- Đổi mật khẩu.
- Quản lý tài khoản nhân viên.
- Khóa và mở khóa tài khoản.
- Phân quyền người dùng theo ba vai trò ADMIN, STAFF và READER.

### 6.2. Quản lý sách và danh mục

- Xem danh sách và thông tin chi tiết sách.
- Thêm, chỉnh sửa thông tin sách.
- Cập nhật số lượng và tình trạng sách.
- Xóa mềm và khôi phục sách.
- Quản lý tác giả.
- Quản lý thể loại.
- Quản lý nhà xuất bản.
- Tìm kiếm và lọc sách theo các tiêu chí.

### 6.3. Quản lý độc giả

- Xem danh sách độc giả.
- Thêm và chỉnh sửa thông tin độc giả.
- Khóa và mở khóa tài khoản độc giả.
- Tra cứu lịch sử mượn – trả.
- Theo dõi tình trạng hoạt động của độc giả.

### 6.4. Quản lý mượn – trả sách

- Gửi yêu cầu mượn sách.
- Tiếp nhận, duyệt hoặc từ chối yêu cầu.
- Lập phiếu mượn.
- Xác nhận bàn giao sách.
- Xác nhận trả sách.
- Theo dõi thời hạn trả.
- Gửi và phê duyệt yêu cầu gia hạn.
- Theo dõi các trường hợp mượn sách quá hạn.

### 6.5. Quản lý vi phạm và phiếu phạt

- Ghi nhận trường hợp sách hỏng hoặc mất.
- Ghi nhận trường hợp trả sách quá hạn.
- Tính phí phạt theo quy định.
- Lập phiếu phạt.
- Ghi nhận thanh toán.
- Theo dõi trạng thái thanh toán.
- Cho phép độc giả xem các khoản phí phạt cá nhân.

### 6.6. Đánh giá sách

- Độc giả đánh giá sách bằng số sao.
- Ghi nhận nhận xét của độc giả.
- Xem danh sách đánh giá theo từng đầu sách.

### 6.7. Thống kê và báo cáo

- Thống kê tổng số sách và số lượng sách hiện có.
- Thống kê số lượt mượn – trả.
- Thống kê sách được mượn nhiều nhất.
- Theo dõi tình trạng sách quá hạn.
- Thống kê hoạt động của nhân viên.
- Xuất báo cáo Excel hoặc PDF theo quyền được cấp.

### 6.8. Cấu hình và giám sát hệ thống

- Thiết lập số lượng sách tối đa được mượn.
- Thiết lập thời hạn mượn sách.
- Thiết lập quy định gia hạn.
- Thiết lập mức phí phạt.
- Theo dõi nhật ký hoạt động.
- Quản lý và gửi thông báo đến người dùng.

> Lưu ý: Một số chức năng như yêu cầu mượn, gia hạn, thông báo, nhật ký, cấu hình và báo cáo cần được bổ sung cấu trúc dữ liệu hoặc cơ chế xử lý tương ứng. Đây là phạm vi chức năng định hướng, không phải tất cả đều đã có trong schema hiện tại.

## 7. Cấu trúc thư mục đề xuất

```text
book-borrowing-website/
├── backend/
│   ├── src/
│   │   ├── config/          # Cấu hình và kết nối MongoDB
│   │   ├── models/          # Mongoose models
│   │   ├── controllers/     # Xử lý nghiệp vụ
│   │   ├── routes/          # Định nghĩa API
│   │   ├── middlewares/     # Xác thực, phân quyền và xử lý lỗi
│   │   ├── services/        # Logic nghiệp vụ dùng chung
│   │   ├── utils/           # Hàm tiện ích
│   │   └── app.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── views/
│   │   ├── router/
│   │   ├── stores/
│   │   ├── services/        # Gọi REST API
│   │   ├── composables/
│   │   └── App.vue
│   ├── .env.example
│   └── package.json
│
└── README.md
```

Đây là cấu trúc gợi ý, có thể điều chỉnh theo cách tổ chức mã nguồn thực tế.

## 8. Định hướng thiết kế API

Có thể tổ chức REST API theo các nhóm tài nguyên sau:

| Nhóm | Endpoint tham khảo | Mục đích |
|---|---|---|
| Xác thực | `/api/auth` | Đăng nhập, đăng ký, xác thực |
| Độc giả | `/api/readers` | Quản lý độc giả |
| Sách | `/api/books` | Quản lý và tra cứu sách |
| Tác giả | `/api/authors` | Quản lý tác giả |
| Thể loại | `/api/categories` | Quản lý thể loại |
| Nhà xuất bản | `/api/publishers` | Quản lý nhà xuất bản |
| Nhân viên | `/api/employees` | Quản lý nhân viên |
| Mượn sách | `/api/borrowings` | Theo dõi mượn và trả |
| Đánh giá | `/api/reviews` | Quản lý đánh giá sách |
| Phiếu phạt | `/api/fines` | Quản lý phiếu phạt |
| Thông báo | `/api/notifications` | Quản lý thông báo |
| Thống kê | `/api/statistics` | Thống kê và báo cáo |
| Cấu hình | `/api/settings` | Quản lý cấu hình nghiệp vụ |

### 8.1. Định hướng Middleware phân quyền

Backend cần triển khai các middleware để kiểm soát quyền truy cập.

- `authenticate`: Kiểm tra JWT và xác định người dùng hiện tại.
- `authorize`: Kiểm tra vai trò người dùng có được phép truy cập chức năng hay không.
- `checkOwnership`: Kiểm tra quyền sở hữu dữ liệu, đặc biệt đối với các API của READER.

Ví dụ định hướng:

```javascript
router.post(
  "/books",
  authenticate,
  authorize("ADMIN", "STAFF"),
  createBook
);

router.delete(
  "/books/:id",
  authenticate,
  authorize("ADMIN"),
  deleteBook
);

router.get(
  "/readers/me/borrowings",
  authenticate,
  authorize("READER"),
  getMyBorrowings
);
```

> Ví dụ trên chỉ minh họa cách tổ chức middleware, cần điều chỉnh theo cấu trúc API và cách xác thực thực tế của dự án.

## 9. Cài đặt và chạy dự án

### Yêu cầu môi trường

- Node.js và npm.
- MongoDB cài đặt local hoặc MongoDB Atlas.
- Git.

### 9.1. Backend

```bash
cd backend
npm install
```

Tạo file `.env` trong thư mục `backend`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/book_borrowing
JWT_SECRET=your_secret_key
```

Chạy backend (tùy theo script được khai báo trong `package.json`):

```bash
npm run dev
```

### 9.2. Frontend

Mở terminal khác:

```bash
cd frontend
npm install
```

Tạo file `.env` trong thư mục `frontend`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Chạy frontend:

```bash
npm run dev
```

> Các lệnh trên là hướng dẫn khởi tạo dự kiến. Tên script, endpoint và biến môi trường cần khớp với cấu hình thực tế của dự án.

## 10. Lưu ý khi hoàn thiện schema

1. **Tác giả:** Trong schema hiện tại, `Sach.TacGia` có kiểu Number, còn `TacGia.MaTG` cũng có kiểu Number. Nên thống nhất tên trường tham chiếu, ví dụ `MaTG`, và xác định một sách chỉ có một tác giả hay nhiều tác giả.

2. **Số quyển:** Cần làm rõ `Sach.SoQuyen` là tổng số quyển hay số quyển hiện có. `SoQuyenConLai` cần được cập nhật nhất quán khi phát sinh mượn, trả hoặc sách hỏng, mất.

3. **Mượn – trả:** Collection `TheoDoiMuonSach` hiện chưa thể hiện đầy đủ quy trình yêu cầu mượn, duyệt, bàn giao, gia hạn và trả sách. Có thể bổ sung trường trạng thái hoặc thiết kế collection riêng cho yêu cầu mượn.

4. **Phiếu phạt:** Cần quy định các giá trị hợp lệ cho `TrangThaiThanhToan`, ví dụ `UNPAID`, `PAID` và `PARTIALLY_PAID` nếu hỗ trợ thanh toán một phần.

5. **Tài khoản và phân quyền:** Cần bổ sung trường `Role` để xác định vai trò người dùng. Có thể lưu `ADMIN`, `STAFF`, `READER` trong trường này và xây dựng cơ chế xác thực thống nhất.

6. **Trạng thái tài khoản:** Nên bổ sung trường trạng thái để hỗ trợ khóa và mở khóa tài khoản.

7. **Xóa mềm:** Có thể bổ sung trường `isDeleted` hoặc `deletedAt` cho sách và các danh mục để bảo toàn dữ liệu được tham chiếu.

8. **Thông báo và nhật ký:** Nếu triển khai các chức năng này, cần thiết kế collection riêng để lưu nội dung thông báo, người nhận, người thực hiện và thời điểm thao tác.

9. **Kiểu dữ liệu:** Khi triển khai MongoDB/Mongoose, cần ánh xạ rõ `ObjectId`, `Date`, `Number` và kiểu tiền tệ. Với tiền, nên thống nhất cách lưu và làm tròn để tránh sai lệch.

10. **Tên trường:** Nên thống nhất quy tắc đặt tên (ví dụ camelCase hoặc PascalCase) giữa schema, model, API và frontend.

11. **Ràng buộc nghiệp vụ:** Không cho phép xóa sách hoặc danh mục đang được giao dịch tham chiếu; không cho phép số lượng sách còn lại vượt quá tổng số lượng bản sao.

## 11. Trạng thái dự án

Đồ án hướng đến xây dựng website quản lý mượn sách với frontend Vue.js, backend Express.js trên Node.js và cơ sở dữ liệu MongoDB.

Hệ thống sử dụng cơ chế phân quyền RBAC với ba vai trò ADMIN, STAFF và READER nhằm phân tách quyền quản trị, vận hành nghiệp vụ và sử dụng dịch vụ thư viện.

Các chức năng và quy tắc nghiệp vụ sẽ được triển khai, kiểm thử và cập nhật theo tiến độ thực hiện đồ án.