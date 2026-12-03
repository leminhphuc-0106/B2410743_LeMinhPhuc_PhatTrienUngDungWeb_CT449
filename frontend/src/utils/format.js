export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleDateString("vi-VN");
}

export function formatMoney(value) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? `${new Intl.NumberFormat("vi-VN").format(amount)}₫`
    : "—";
}

export function formatNumber(value) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? new Intl.NumberFormat("vi-VN").format(amount)
    : "0";
}

export function readerName(reader) {
  if (!reader) return "Độc giả";

  return (
    [reader.HoLot, reader.Ten].filter(Boolean).join(" ") ||
    reader.Email ||
    "Độc giả"
  );
}

export function initials(name) {
  const value = String(name || "").trim();

  return value ? value.charAt(0).toUpperCase() : "?";
}

export function borrowStatus(borrow) {
  if (borrow?.NgayTra || borrow?.TrangThai === "DaTra") {
    return { label: "Đã trả", tone: "ok" };
  }

  if (borrow?.TrangThai === "ChoDuyet") {
    return { label: "Chờ duyệt", tone: "warn" };
  }

  if (borrow?.TrangThai === "TuChoi") {
    return { label: "Từ chối", tone: "danger" };
  }

  const dueDate = borrow?.NgayHenTra ? new Date(borrow.NgayHenTra) : null;

  if (dueDate && !Number.isNaN(dueDate.getTime()) && dueDate < new Date()) {
    return { label: "Quá hạn", tone: "danger" };
  }

  const borrowDate = borrow?.NgayMuon ? new Date(borrow.NgayMuon) : null;

  if (borrowDate && !Number.isNaN(borrowDate.getTime())) {
    const days = Math.floor((Date.now() - borrowDate.getTime()) / 86400000);

    if (days > 30) {
      return { label: "Quá hạn", tone: "danger" };
    }
  }

  return { label: "Đang mượn", tone: "warn" };
}

export function borrowStatusLabel(status) {
  const labels = {
    ChoDuyet: "Chờ duyệt",
    DaDuyet: "Đã duyệt",
    DangMuon: "Đang mượn",
    DaTra: "Đã trả",
    TuChoi: "Từ chối",
  };

  return labels[status] || "Đang mượn";
}
