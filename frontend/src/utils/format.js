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
  if (borrow?.NgayTra) {
    return { label: "Đã trả", tone: "ok" };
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
