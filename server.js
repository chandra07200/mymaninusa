const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { bookings: [], contacts: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return { bookings: [], contacts: [] };
  }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

app.get('/api/services', (req, res) => {
  const services = [
    {
      id: 1,
      title: 'Personal Assistance',
      icon: '👤',
      description: 'Delegate your personal tasks — travel planning, calendar management, appointments, and everyday errands.',
      features: ['Travel itineraries', 'Calendar management', 'Appointment scheduling', 'Personal shopping'],
    },
    {
      id: 2,
      title: 'Business Support',
      icon: '💼',
      description: 'Outsource your business operations — customer support, bookkeeping, research, and administrative tasks.',
      features: ['Customer support', 'Bookkeeping', 'Market research', 'Data entry'],
    },
    {
      id: 3,
      title: 'Virtual Assistance',
      icon: '💻',
      description: 'Remote administrative support for entrepreneurs and professionals across time zones.',
      features: ['Email management', 'Scheduling', 'Document preparation', 'Online research'],
    },
    {
      id: 4,
      title: 'Concierge Services',
      icon: '🎯',
      description: 'Premium lifestyle management — event planning, reservations, and exclusive access.',
      features: ['Event planning', 'Restaurant reservations', 'Ticket booking', 'VIP access'],
    },
  ];
  res.json(services);
});

app.post('/api/bookings', (req, res) => {
  const { name, email, phone, service, message, preferred_date, preferred_time } = req.body;

  if (!name || !email || !phone || !service) {
    return res.status(400).json({ error: 'All required fields must be filled' });
  }

  db = readData();
  const newId = db.bookings.length > 0 ? Math.max(...db.bookings.map(b => b.id)) + 1 : 1;
  const booking = {
    id: newId,
    name,
    email,
    phone,
    service,
    message: message || '',
    preferred_date: preferred_date || '',
    preferred_time: preferred_time || '',
    status: 'pending',
    created_at: new Date().toISOString(),
  };

  db.bookings.push(booking);
  writeData(db);

  res.json({ id: newId, message: 'Booking request submitted successfully' });
});

app.get('/api/bookings', (req, res) => {
  db = readData();
  const bookings = [...db.bookings].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(bookings);
});

app.patch('/api/bookings/:id/status', (req, res) => {
  const id = parseInt(req.params.id);
  const { status } = req.body;

  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  db = readData();
  const booking = db.bookings.find(b => b.id === id);
  if (!booking) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  booking.status = status;
  writeData(db);

  res.json({ message: 'Booking status updated' });
});

app.delete('/api/bookings/:id', (req, res) => {
  const id = parseInt(req.params.id);
  db = readData();
  const index = db.bookings.findIndex(b => b.id === id);
  if (index === -1) {
    return res.status(404).json({ error: 'Booking not found' });
  }

  db.bookings.splice(index, 1);
  writeData(db);

  res.json({ message: 'Booking deleted' });
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  db = readData();
  const newId = db.contacts.length > 0 ? Math.max(...db.contacts.map(c => c.id)) + 1 : 1;
  const contact = {
    id: newId,
    name,
    email,
    subject,
    message,
    created_at: new Date().toISOString(),
    read: false,
  };

  db.contacts.push(contact);
  writeData(db);

  res.json({ id: newId, message: 'Message sent successfully' });
});

app.get('/api/contacts', (req, res) => {
  db = readData();
  const contacts = [...db.contacts].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json(contacts);
});

app.listen(PORT, () => {
  console.log(`Service Concierge website running on http://localhost:${PORT}`);
});