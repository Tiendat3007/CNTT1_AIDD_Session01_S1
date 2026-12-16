// ===== Mã nền (có sẵn, KHÔNG sửa) =====
// Danh sách việc của nhóm chị Linh, dùng chung cho các bài tập Session 01.
const tasks = [
  { id: 'T1', title: 'Gửi báo cáo tuần', due: '2026-12-06', done: false },
  { id: 'T2', title: 'Họp nhóm', due: '2026-12-07', done: false },
  { id: 'T3', title: 'Duyệt giao diện', due: '2026-12-06', done: true },
  { id: 'T4', title: 'Chốt danh sách khách mời', due: '2026-12-08', done: false },
  { id: 'T5', title: 'Đặt phòng họp', due: '2026-12-07', done: true },
  { id: 'T6', title: 'Gửi biên bản họp', due: '2026-12-08', done: false },
  { id: 'T7', title: 'Tổng kết năm', due: '2027-01-01', done: false },
  { id: 'T8', title: 'Viết tài liệu hướng dẫn', due: null, done: false },
];

// Ngày hôm nay theo giờ của máy, dạng 'YYYY-MM-DD' (bản đúng chốt ở Lesson 01).
function todayLocal(now) {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Việc quá hạn: chưa xong và có hạn trước hôm nay.
function overdue(tasks, now) {
  const today = todayLocal(now);
  return tasks.filter(t => !t.done && t.due < today);
}
// ===== HẾT MÃ NỀN =====

// ===== BÀI LÀM: S1. Định nghĩa "việc trong tuần" của riêng bạn =====
// Định nghĩa: việc trong tuần là việc chưa xong, có ngày hạn (due !== null),
// và ngày hạn nằm trong tuần lịch Thứ Hai -> Chủ Nhật chứa ngày hiện tại theo giờ máy.
//
// thisWeek(tasks, now)
//   Đầu vào: tasks - mảng việc { id, title, due ('YYYY-MM-DD' hoặc null), done };
//            now   - thời điểm hiện tại (Date).
//   Đầu ra:  mảng các việc trong tuần theo định nghĩa, giữ nguyên thứ tự; không đổi tasks.
function thisWeek(tasks, now) {
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMonday);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const weekStart = todayLocal(monday);
  const weekEnd = todayLocal(sunday);
  return tasks.filter(
    t => !t.done && typeof t.due === 'string' && t.due >= weekStart && t.due <= weekEnd
  );
}

const cases = [
  {
    label: 'Chủ Nhật 06/12 23:30',
    now: new Date(2026, 11, 6, 23, 30),
    expected: 'T1',
  },
  {
    label: 'Thứ Hai 07/12 00:30',
    now: new Date(2026, 11, 7, 0, 30),
    expected: 'T2,T4,T6',
  },
  {
    label: 'Thứ Hai 07/12 09:00',
    now: new Date(2026, 11, 7, 9, 0),
    expected: 'T2,T4,T6',
  },
  {
    label: 'Thứ Ba 08/12 06:30',
    now: new Date(2026, 11, 8, 6, 30),
    expected: 'T2,T4,T6',
  },
  {
    label: 'Chủ Nhật 13/12 23:30',
    now: new Date(2026, 11, 13, 23, 30),
    expected: 'T2,T4,T6',
  },
  {
    label: 'Thứ Hai 14/12 00:30',
    now: new Date(2026, 11, 14, 0, 30),
    expected: '',
  },
  {
    label: 'Thứ Hai 28/12 06:30',
    now: new Date(2026, 11, 28, 6, 30),
    expected: 'T7',
  },
  {
    label: 'Chủ Nhật 03/01 22:00',
    now: new Date(2027, 0, 3, 22, 0),
    expected: 'T7',
  },
];

module.exports = { tasks, todayLocal, overdue, thisWeek, cases };

if (require.main === module) {
  for (const c of cases) {
    const actual = thisWeek(tasks, c.now).map(t => t.id).join(',');
    const expectedText = c.expected === '' ? '(không có)' : c.expected;
    const actualText = actual === '' ? '(không có)' : actual;
    console.log(`${c.label} | mong đợi: ${expectedText} | thực tế: ${actualText}`);
  }
}
