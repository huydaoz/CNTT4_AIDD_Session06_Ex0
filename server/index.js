import {createServer} from 'node:http';
import {db} from './db.js';

const send = (response, status, body) => {
  response.writeHead(status, {'content-type': 'application/json; charset=utf-8'});
  response.end(JSON.stringify(body));
};

createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  if (request.method === 'GET' && url.pathname === '/api/rooms') {
    return send(response, 200, db.prepare('SELECT * FROM rooms').all());
  }
  if (request.method === 'GET' && url.pathname === '/api/bookings') {
    const bookings = db.prepare(`
      SELECT bookings.id, bookings.room_id AS roomId, rooms.name AS roomName,
        bookings.owner, bookings.title, bookings.date, bookings.start_time AS startTime,
        bookings.end_time AS endTime, bookings.status
      FROM bookings JOIN rooms ON rooms.id = bookings.room_id
      WHERE bookings.owner = 'Nam'
      ORDER BY bookings.date, bookings.start_time
    `).all();
    return send(response, 200, bookings);
  }
  if (request.method === 'POST' && url.pathname === '/api/bookings') {
    let raw = '';
    for await (const chunk of request) raw += chunk;
    const {roomId, owner, title, date, startTime, endTime} = JSON.parse(raw);
    if (!roomId || !owner || !title || !date || !startTime || !endTime || endTime <= startTime) {
      return send(response, 400, {error: 'Thông tin chưa hợp lệ'});
    }
    const clash = db
      .prepare("SELECT id FROM bookings WHERE room_id = ? AND date = ? AND status = 'booked' AND start_time < ? AND end_time > ?")
      .get(roomId, date, endTime, startTime);
    if (clash) return send(response, 409, {error: 'Phòng đã có người đặt trong giờ này'});
    db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time) VALUES (?, ?, ?, ?, ?, ?)').run(
      roomId, owner, title, date, startTime, endTime,
    );
    return send(response, 201, {ok: true});
  }
  const cancelMatch = url.pathname.match(/^\/api\/bookings\/(\d+)\/cancel$/);
  if (request.method === 'PATCH' && cancelMatch) {
    const result = db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ? AND owner = 'Nam' AND status = 'booked'")
      .run(Number(cancelMatch[1]));
    if (!result.changes) return send(response, 404, {error: 'Không tìm thấy lịch đang hoạt động'});
    return send(response, 200, {ok: true});
  }
  const deleteMatch = url.pathname.match(/^\/api\/bookings\/(\d+)$/);
  if (request.method === 'DELETE' && deleteMatch) {
    const result = db.prepare("DELETE FROM bookings WHERE id = ? AND owner = 'Nam'")
      .run(Number(deleteMatch[1]));
    if (!result.changes) return send(response, 404, {error: 'Không tìm thấy lịch'});
    return send(response, 200, {ok: true});
  }
  return send(response, 404, {error: 'Không tìm thấy'});
}).listen(5191, () => console.log('API: http://localhost:5191'));
