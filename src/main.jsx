import {createRoot} from 'react-dom/client';
import {useEffect, useState} from 'react';
import './styles.css';

const today = '2026-12-14';
const formatDate = (value) => {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
};

function App() {
  const [page, setPage] = useState(location.hash.slice(1) || 'rooms');
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [date, setDate] = useState(today);
  const [form, setForm] = useState({roomId: '1', owner: 'Nam', title: '', date: today, startTime: '09:00', endTime: '10:00'});
  const [message, setMessage] = useState('');

  const loadData = async () => {
    const [roomResponse, bookingResponse] = await Promise.all([fetch('/api/rooms'), fetch('/api/bookings')]);
    if (!roomResponse.ok || !bookingResponse.ok) throw new Error('Không tải được dữ liệu');
    setRooms(await roomResponse.json());
    setBookings(await bookingResponse.json());
  };

  useEffect(() => {
    const onHashChange = () => setPage(location.hash.slice(1) || 'rooms');
    window.addEventListener('hashchange', onHashChange);
    loadData().catch(() => setMessage('Không tải được dữ liệu. Vui lòng tải lại trang.'));
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const goToBooking = (roomId) => {
    setForm((current) => ({...current, roomId: String(roomId), date}));
    location.hash = 'book';
  };

  const submitBooking = async (event) => {
    event.preventDefault();
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify(form),
      });
      const result = await response.json();
      setMessage(response.ok ? 'Đã đặt phòng.' : result.error);
      if (response.ok) {
        await loadData();
        setForm((current) => ({...current, title: ''}));
      }
    } catch {
      setMessage('Không thể đặt phòng. Vui lòng thử lại.');
    }
  };

  const cancelBooking = async (booking) => {
    if (!window.confirm(`Bạn có chắc muốn hủy lịch "${booking.title}" không?`)) return;
    try {
      const response = await fetch(`/api/bookings/${booking.id}/cancel`, {method: 'PATCH'});
      const result = await response.json();
      setMessage(response.ok ? 'Đã hủy lịch.' : result.error);
      if (response.ok) await loadData();
    } catch {
      setMessage('Không thể hủy lịch. Vui lòng thử lại.');
    }
  };

  const selectedBookings = bookings.filter((booking) => booking.date === date && booking.status === 'booked');
  const activeBookings = bookings.filter((booking) => booking.status === 'booked');

  return (
    <>
      <header className="topbar">
        <a className="brand" href="#rooms">Đặt phòng họp</a>
        <nav aria-label="Điều hướng chính">
          <a href="#book" aria-current={page === 'book' ? 'page' : undefined}>Đặt phòng</a>
          <a href="#rooms" aria-current={page === 'rooms' ? 'page' : undefined}>Phòng họp</a>
          <a href="#bookings" aria-current={page === 'bookings' ? 'page' : undefined}>Lịch của tôi</a>
        </nav>
      </header>
      <main>
        {page === 'book' ? (
          <section>
            <h1>Đặt phòng họp</h1>
            <form className="booking-form" onSubmit={submitBooking}>
              <label>Phòng
                <select value={form.roomId} onChange={(event) => setForm({...form, roomId: event.target.value})}>
                  {rooms.map((room) => <option key={room.id} value={room.id}>{room.name}</option>)}
                </select>
              </label>
              <label>Nội dung <input required value={form.title} onChange={(event) => setForm({...form, title: event.target.value})} /></label>
              <label><span>Ngày: {formatDate(form.date)}</span><input className="date-picker" required aria-label="Ngày" type="date" value={form.date} onChange={(event) => setForm({...form, date: event.target.value})} /></label>
              <label>Từ <input required type="time" value={form.startTime} onChange={(event) => setForm({...form, startTime: event.target.value})} /></label>
              <label>Đến <input required type="time" value={form.endTime} onChange={(event) => setForm({...form, endTime: event.target.value})} /></label>
              <button type="submit">Đặt phòng</button>
              <p className="notice" role="status">{message}</p>
            </form>
          </section>
        ) : page === 'bookings' ? (
          <section>
            <h1>Lịch của tôi</h1>
            <div className="card-grid">
              {bookings.map((booking) => (
                <article className="booking-card" key={booking.id}>
                  <h2>{booking.title}</h2>
                  <p>{booking.roomName}</p>
                  <p>{formatDate(booking.date)} · {booking.startTime}–{booking.endTime}</p>
                  <span className={`status ${booking.status}`}>{booking.status === 'booked' ? 'Đã đặt' : 'Đã hủy'}</span>
                  {booking.status === 'booked' && <button className="cancel-button" onClick={() => cancelBooking(booking)}>Hủy lịch</button>}
                </article>
              ))}
            </div>
            {!bookings.length && <p>Chưa có lịch đặt.</p>}
            <p className="notice" role="status">{message}</p>
          </section>
        ) : (
          <section>
            <h1>Phòng họp</h1>
            <label className="date-filter"><span>Ngày: {formatDate(date)}</span><input className="date-picker" aria-label="Ngày" type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label>
            <div className="card-grid">
              {rooms.map((room) => {
                const roomBookings = selectedBookings.filter((booking) => booking.roomId === room.id);
                return <article className="room-card" key={room.id}>
                  <h2>{room.name}</h2>
                  <p>Sức chứa: {room.capacity} người</p>
                  <p>{roomBookings.length
                    ? roomBookings.map((booking) => `${booking.startTime}–${booking.endTime} đã đặt`).join(', ')
                    : 'Còn trống cả ngày'}</p>
                  <button onClick={() => goToBooking(room.id)}>Đặt phòng này</button>
                </article>;
              })}
            </div>
            <p className="notice" role="status">{activeBookings.length} lịch đang hoạt động</p>
          </section>
        )}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
