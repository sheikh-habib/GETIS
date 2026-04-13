/* =============================================================================
   script.js - Booking + Admin logic
   - Handles: booking submit, localStorage management, admin login, table rendering,
     delete booking, CSV/JSON export, package-card auto-fill, and responsive helpers.
 
============================================================================= */

/* -----------------------------
   DOMContentLoaded: wire events when page is ready
------------------------------ */
document.addEventListener('DOMContentLoaded', () => {
  // Booking form submit (if present on page)
  const form = document.getElementById('bookingForm');
  if (form) form.addEventListener('submit', saveBooking);

  // Load admin table if admin page is open
  loadAdminTable();

  // Setup click handlers for package cards (auto-fill package select)
  setupPackageCardClicks();

  
});

/* ===========================
   ADMIN LOGIN (client-side)
   - Simple password check
   - NOTE: This is client-side only. For a production system, implement server-side auth.
   - Default password is '12345' (change this before sharing publicly)
=========================== */
function checkLogin() {
  const input = document.getElementById('adminPass');
  const msg = document.getElementById('loginMsg');
  if (!input) return;

  const password = input.value;
  // TODO: replace with a secure server-side authentication
  const correctPassword = 'admin123';

  if (password === correctPassword) {
    // Hide login overlay and show admin UI
    const loginScreen = document.getElementById('loginScreen');
    if (loginScreen) loginScreen.style.display = 'none';

    const sidebar = document.querySelector('.sidebar');
    const main = document.querySelector('.main-content');
    if (sidebar) sidebar.classList.remove('hidden');
    if (main) main.classList.remove('hidden');

    // Clear message
    if (msg) msg.innerText = '';
    // Re-render table after showing UI
    loadAdminTable();
  } else {
    if (msg) {
      msg.innerText = 'Incorrect password. Please try again.';
      msg.style.color = 'red';
    }
  }
}

/* ===========================
   SAVE BOOKING
   - Collects form values and stores in localStorage under the "bookings" key
   - Resets form and shows a temporary success message
=========================== */
function saveBooking(e) {
  e.preventDefault();
  const name = document.getElementById('name')?.value?.trim() || '';
  const email = document.getElementById('email')?.value?.trim() || '';
  const date = document.getElementById('date')?.value || '';
  const destination = document.getElementById('destination')?.value || '';
  const packageName = document.getElementById('package')?.value || '';

  // Basic validation (more can be added)
  if (!name || !email || !date || !destination || !packageName) {
    const msg = document.getElementById('message');
    if (msg) {
      msg.innerText = 'Please complete all fields.';
      msg.style.color = 'red';
      setTimeout(() => { msg.innerText = ''; }, 3000);
    }
    return;
  }

  const booking = { name, email, date, destination, packageName };

  // Persist to localStorage
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  bookings.push(booking);
  localStorage.setItem('bookings', JSON.stringify(bookings));

  // Feedback & reset
  const msg = document.getElementById('message');
  if (msg) {
    msg.innerText = 'Booking submitted successfully!';
    msg.style.color = 'green';
  }
  const form = document.getElementById('bookingForm');
  if (form) form.reset();

  setTimeout(() => { if (msg) msg.innerText = ''; }, 3000);
}

/* ===========================
   LOAD ADMIN TABLE
   - Reads bookings from localStorage and injects rows into the admin table body
   - Adds a Delete button for each record
=========================== */
function loadAdminTable() {
  const tableBody = document.getElementById('recordsBody');
  if (!tableBody) return;

  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  tableBody.innerHTML = ''; // reset

  bookings.forEach((b, i) => {
    const tr = document.createElement('tr');

    // Compose table row with accessible markup
    tr.innerHTML = `
      <td class="px-4 py-3">${i + 1}</td>
      <td class="px-4 py-3">${escapeHtml(b.name)}</td>
      <td class="px-4 py-3">${escapeHtml(b.email)}</td>
      <td class="px-4 py-3">${escapeHtml(b.date)}</td>
      <td class="px-4 py-3">${escapeHtml(b.destination)}</td>
      <td class="px-4 py-3">${escapeHtml(b.packageName)}</td>
      <td class="px-4 py-3"><button class="delete-btn" onclick="deleteBooking(${i})">Delete</button></td>
    `;

    tableBody.appendChild(tr);
  });
}

/* ===========================
   DELETE BOOKING
   - Removes a booking by index and updates localStorage + table
=========================== */
function deleteBooking(index) {
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  if (index < 0 || index >= bookings.length) return;
  bookings.splice(index, 1);
  localStorage.setItem('bookings', JSON.stringify(bookings));
  loadAdminTable();
}

/* ===========================
   DOWNLOAD CSV
   - Builds a CSV string and triggers a download
=========================== */
function downloadCSV() {
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  if (!bookings.length) return alert('No bookings available to download.');

  // CSV header
  const header = ['Name', 'Email', 'Date', 'Destination', 'Package'];
  const rows = bookings.map(b => [
    csvSafe(b.name), csvSafe(b.email), csvSafe(b.date), csvSafe(b.destination), csvSafe(b.packageName)
  ]);

  const csvContent = [header, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'bookings.csv';
  a.click();

  URL.revokeObjectURL(url);
}

/* ===========================
   DOWNLOAD JSON
   - Triggers download of current bookings as JSON file
=========================== */
function downloadJSON() {
  const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
  if (!bookings.length) return alert('No bookings available to download.');

  const blob = new Blob([JSON.stringify(bookings, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'bookings.json';
  a.click();

  URL.revokeObjectURL(url);
}

/* ===========================
   PACKAGE CARD AUTO-FILL
   - When a user clicks a package card, auto-select the package in the form and scroll to form
=========================== */
function setupPackageCardClicks() {
  const selectButtons = document.querySelectorAll('.select-pkg-btn');
  const pkgSelect = document.getElementById('package');

  if (!selectButtons.length || !pkgSelect) return;

  selectButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();  // prevents full card click event

      const card = btn.closest('.pkg-card');

      const name = card.getAttribute('data-package-name');
      const days = card.getAttribute('data-package-days');
      const desc = card.getAttribute('data-package-desc');
      const price = card.getAttribute('data-package-price');

      const optionText = `${name} — ${days} — $${price}`;
      let found = false;

      // Check if matching option exists
      for (const opt of pkgSelect.options) {
        if (opt.textContent.trim().startsWith(name)) {
          pkgSelect.value = opt.value;
          found = true;
          break;
        }
      }

      // If not found, create a temporary option
      if (!found) {
        const tmp = document.createElement('option');
        tmp.value = optionText;
        tmp.text = optionText;
        pkgSelect.appendChild(tmp);
        pkgSelect.value = optionText;
      }

      // Scroll to booking form
      const form = document.getElementById('bookingForm');
      if (form) {
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });
}


/* ===========================
   Helper functions
=========================== */

/**
 * escapeHtml - simple escape to prevent HTML injection in table cells
 */
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * csvSafe - ensures that CSV fields containing commas/newlines are wrapped in quotes
 */
function csvSafe(field) {
  if (field == null) return '';
  const s = String(field);
  // Escape quotes by doubling them, wrap the field in quotes if it contains comma/newline/quote
  if (s.includes(',') || s.includes('\n') || s.includes('"')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}
