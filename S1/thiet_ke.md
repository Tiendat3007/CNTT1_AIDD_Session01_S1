# Thiết kế định nghĩa "việc trong tuần" (bài S1)

## 1. Định nghĩa (một câu)

**Việc trong tuần** là các việc **chưa xong** (`done === false`), **có ngày hạn** (`due !== null`), và ngày hạn đó nằm trong **tuần lịch từ Thứ Hai đến hết Chủ Nhật** chứa ngày hiện tại theo **giờ của máy** (`todayLocal`).

---

## 2. Vì sao chọn định nghĩa này

- **Khớp ngữ cảnh sử dụng của chị Linh:** Chị Linh nói *"Thứ Hai nào mình cũng muốn xem việc trong tuần"*. Theo lịch làm việc tại Việt Nam và chuẩn ISO 8601, một tuần làm việc bắt đầu từ **Thứ Hai** và kết thúc vào **Chủ Nhật**. Nhờ đó, sáng Thứ Hai chị Linh thấy trọn vẹn các việc cần làm trong tuần mới (`Thứ Hai → Chủ Nhật`), và khi xem lại vào bất kỳ ngày nào giữa tuần (Thứ Ba, Thứ Tư…), danh sách vẫn neo cố định vào đúng tuần đó, không bị trôi sang tuần sau.
- **Tách bạch vai trò với các mục lọc khác:**
  - Việc chưa xong nhưng hạn đã rơi vào tuần trước (như `T1` hạn Chủ Nhật `06/12` khi xem vào sáng Thứ Hai `07/12`) thuộc nhóm **Quá hạn (`overdue`)**, không trộn lẫn vào kế hoạch mới của tuần hiện tại.
  - Việc đã hoàn thành (`done: true`, như `T3`, `T5`) không còn cần thực hiện nữa nên loại bỏ để danh sách gọn gàng.
  - Việc chưa có ngày hạn (`due: null`, như `T8`) là việc tồn đọng chưa xếp lịch, chưa có cam kết hoàn thành trong tuần này nên loại ra và tránh lỗi so sánh với `null`.
- **Dùng ngày theo giờ máy (`todayLocal`):** Tránh lỗi lệch ngày vào sáng sớm (`00:30`, `06:30` Thứ Hai giờ Việt Nam là vẫn còn Chủ Nhật theo giờ UTC), bảo đảm kết quả nhất quán ở mọi múi giờ (`Asia/Ho_Chi_Minh`, `UTC`, `America/New_York`).

---

## 3. Các cách hiểu khác đã cân nhắc và loại

1. **Cách hiểu 1: "7 ngày tới kể từ hôm nay" (`today <= due <= today + 6 ngày`) — cửa sổ trượt.**
   - *Lý do loại:* Chỉ trùng với tuần làm việc khi xem đúng vào Thứ Hai. Nếu xem vào Thứ Năm hay Thứ Sáu, danh sách lại kéo thêm việc của tuần sau vào, không còn là danh sách *"việc trong tuần"* cố định để nhóm theo dõi tiến độ từ buổi họp đầu tuần.
2. **Cách hiểu 2: "Tuần lịch từ Chủ Nhật đến Thứ Bảy" (theo mặc định `Date.getDay() === 0` của lịch Mỹ).**
   - *Lý do loại:* Trái với thói quen làm việc ở Việt Nam và câu nói của chị Linh (*"Thứ Hai nào mình cũng muốn xem..."*). Với danh sách `T1–T8`, nếu tuần bắt đầu từ Chủ Nhật thì vào sáng Thứ Hai `07/12`, việc `T1` (hạn Chủ Nhật `06/12`) vẫn bị tính là việc của tuần này dù thực tế là việc của cuối tuần trước và đã quá hạn.
3. **Cách hiểu 3: "Gộp cả việc quá hạn từ tuần trước (`due <= Chủ Nhật tuần này`) hoặc gộp cả việc chưa có hạn (`due === null`)".**
   - *Lý do loại:* Gây chồng chéo với mục **Quá hạn (`overdue`)** sẵn có trong ứng dụng Todo, làm danh sách trong tuần bị phình to và khó phân biệt giữa việc trễ hạn cũ, việc chưa lên lịch (`T8`) với khối lượng cam kết thực sự của tuần hiện tại.

---

## 4. Bảng trường hợp kiểm chứng (trên dữ liệu `T1–T8`)

| Thời điểm (giờ máy) | Tuần lịch tương ứng | Mong đợi | Ghi chú biên |
|---|---|---|---|
| Chủ Nhật 06/12/2026 23:30 | `2026-11-30` → `2026-12-06` | `T1` | Ngay trước ranh giới tuần; loại `T3` (đã xong) và `T2` (tuần sau) |
| Thứ Hai 07/12/2026 00:30 | `2026-12-07` → `2026-12-13` | `T2,T4,T6` | Sáng sớm ngay sau ranh giới tuần mới (UTC vẫn là `06/12`) |
| Thứ Hai 07/12/2026 09:00 | `2026-12-07` → `2026-12-13` | `T2,T4,T6` | Giờ họp sáng Thứ Hai của chị Linh; loại `T1` (tuần trước), `T5` (xong), `T8` (`due: null`) |
| Thứ Ba 08/12/2026 06:30 | `2026-12-07` → `2026-12-13` | `T2,T4,T6` | Sáng sớm giữa tuần; `T2` (hạn Thứ Hai chưa xong) vẫn nằm trong tuần này |
| Chủ Nhật 13/12/2026 23:30 | `2026-12-07` → `2026-12-13` | `T2,T4,T6` | Sát ranh giới cuối tuần `07/12–13/12` |
| Thứ Hai 14/12/2026 00:30 | `2026-12-14` → `2026-12-20` | *(không có)* | Sáng sớm ngay sau ranh giới sang tuần kế tiếp; không có việc nào |
| Thứ Hai 28/12/2026 06:30 | `2026-12-28` → `2027-01-03` | `T7` | Sáng sớm đầu tuần vắt qua ranh giới năm `2026 → 2027` |
| Chủ Nhật 03/01/2027 22:00 | `2026-12-28` → `2027-01-03` | `T7` | Cuối tuần vắt qua năm mới, lùi Thứ Hai về `2026-12-28` |
