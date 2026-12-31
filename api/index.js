const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

const catalogItems = [
  { id: 'px-1', category: 'Printing & Xerox', name: 'A4 Single-Side Xerox', price: '₹2 / sheet', badge: 'Fast Laser', description: 'Crisp black & white laser photocopying printed on 70 GSM high-brightness A4 sheets.' },
  { id: 'px-2', category: 'Printing & Xerox', name: 'A4 Double-Side Xerox', price: '₹3 / sheet', badge: 'Best Value', description: 'Front-and-back eco-friendly A4 photocopying ideal for notes, manuals, and bulk documents.' },
  { id: 'px-3', category: 'Printing & Xerox', name: 'Digital B&W Printout', price: '₹3 / page', badge: 'Instant', description: 'Direct high-resolution black & white prints from PDF, WhatsApp, email, or USB drive.' },
  { id: 'px-4', category: 'Printing & Xerox', name: 'Color Printing (A4)', price: '₹10 / page', badge: 'Vibrant', description: 'Sharp color prints for project reports, certificates, resumes, and official forms.' },
  { id: 'px-5', category: 'Printing & Xerox', name: '5-Minute Passport Photos', price: '₹50 / 8 copies', badge: '5 Mins', description: 'Instant studio-grade passport & stamp-size photos printed on glossy photo paper.' },
  { id: 'px-6', category: 'Printing & Xerox', name: 'Document Lamination', price: '₹20 onwards', badge: 'Waterproof', description: 'Heavy-duty thermal pouch lamination for ID cards, marks cards, and property papers.' },

  { id: 'cb-1', category: 'CSC & Banking', name: 'New PAN Card / Correction', price: 'Govt Fee + Service', badge: 'Authorized CSC', description: 'Assisted NSDL & UTIITSL new PAN applications, name/DOB updates, and e-PAN downloads.' },
  { id: 'cb-2', category: 'CSC & Banking', name: 'Aadhaar Update & PVC Print', price: '₹50 onwards', badge: 'L1 Biometric', description: 'Address updates, document upload assistance, and durable PVC Aadhaar card printing.' },
  { id: 'cb-3', category: 'CSC & Banking', name: 'Caste & Income Certificates', price: 'Govt Fee + Service', badge: 'Nadakacheri / CSC', description: 'Online filing and status tracking for Karnataka Caste, Income, and Residence certificates.' },
  { id: 'cb-4', category: 'CSC & Banking', name: 'Airtel Payments Bank (AePS / DMT)', price: 'Nominal Charges', badge: 'Secure Banking', description: 'Instant Aadhaar-enabled cash withdrawal, balance inquiry, cash deposit, and domestic money transfer.' },

  { id: 'ms-1', category: 'Mobile & Stationery', name: 'Tempered Glass & Mobile Covers', price: '₹99 onwards', badge: 'All Models', description: 'Edge-to-edge 11D/matte tempered glass screen guards and shockproof back covers.' },
  { id: 'ms-2', category: 'Mobile & Stationery', name: 'Fast Chargers & Data Cables', price: '₹149 onwards', badge: 'Warranty Available', description: 'Type-C, Micro-USB, and iPhone fast-charging cables and reliable wall adapters.' },
  { id: 'ms-3', category: 'Mobile & Stationery', name: 'Neckbands & Earbuds', price: '₹299 onwards', badge: 'Clear Audio', description: 'Wired earphones, Bluetooth neckbands, and TWS earbuds with long battery backup.' },
  { id: 'ms-4', category: 'Mobile & Stationery', name: 'Loose Blank A4 Sheets', price: '₹1 / page', badge: '70 GSM', description: 'Single loose 70 GSM A4 sheets for assignments, applications, and handwritten notes.' },
  { id: 'ms-5', category: 'Mobile & Stationery', name: 'School & Office Stationery', price: '₹5 onwards', badge: 'Daily Essentials', description: 'Pens, notebooks, files, folders, glue, markers, envelopes, and exam essentials.' },

  { id: 'ce-1', category: 'Creative & Events', name: 'Custom Handmade Pencil Sketch', price: '₹499 onwards', badge: 'Handcrafted Gift', description: 'Detailed, realistic graphite & charcoal portrait sketches made to order for birthdays and anniversaries.' },
  { id: 'ce-2', category: 'Creative & Events', name: 'Local Event Organizing', price: 'Custom Quote', badge: 'Chandapura Local', description: 'End-to-end planning, decor coordination, and support for birthdays, naming ceremonies, and local events.' }
];

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', store: 'RR LINKS', location: 'Chandapura, Bengaluru Urban - 560081' });
});

app.get('/api/catalog', (req, res) => {
  const { category, search } = req.query;
  let filtered = [...catalogItems];

  if (category && category !== 'All') {
    filtered = filtered.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  if (search && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.price.toLowerCase().includes(q)
    );
  }

  res.status(200).json({ success: true, count: filtered.length, items: filtered });
});

app.post('/api/inquiry', (req, res) => {
  const { name, phone, service, message } = req.body;

  if (!name || !phone || !message) {
    return res.status(400).json({ success: false, error: 'Please fill in your name, phone number, and message.' });
  }

  const referenceId = 'RRL-' + Math.floor(100000 + Math.random() * 900000);
  return res.status(201).json({
    success: true,
    referenceId,
    message: `Thank you, ${name.trim()}! Your inquiry (${referenceId}) has been logged. For fastest response, click the WhatsApp button below to send directly to our counter.`
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`RR LINKS server running at http://localhost:${PORT}`));
}

module.exports = app;
