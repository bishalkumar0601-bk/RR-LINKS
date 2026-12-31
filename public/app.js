document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '919900852416';

  const catalogGrid = document.getElementById('catalogGrid');
  const resultsCount = document.getElementById('resultsCount');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const categoryTabs = document.getElementById('categoryTabs');
  const inquiryForm = document.getElementById('inquiryForm');
  const formFeedback = document.getElementById('formFeedback');
  const submitBtn = document.getElementById('submitBtn');
  const yearEl = document.getElementById('currentYear');

  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  let activeCategory = 'All';
  let searchQuery = '';
  let debounceTimer = null;

  function getWhatsAppUrl(itemName, itemPrice) {
    const message = `Hello RR LINKS! I would like to enquire about: *${itemName}* (${itemPrice}).`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  function renderCatalog(items) {
    if (!items || items.length === 0) {
      resultsCount.textContent = '0 items found';
      catalogGrid.innerHTML = `
        <div class="empty-state">
          <p><strong>No matching products or services found.</strong></p>
          <p style="margin-top:0.4rem;">Try clearing your search or message us directly on WhatsApp for custom requests.</p>
        </div>
      `;
      return;
    }

    resultsCount.textContent = `Showing ${items.length} service${items.length === 1 ? '' : 's'} & product${items.length === 1 ? '' : 's'}`;

    catalogGrid.innerHTML = items
      .map(
        (item) => `
        <article class="item-card">
          <div>
            <div class="item-top">
              <span class="item-cat">${escapeHtml(item.category)}</span>
              <span class="item-badge">${escapeHtml(item.badge)}</span>
            </div>
            <h3 class="item-title">${escapeHtml(item.name)}</h3>
            <div class="item-price">${escapeHtml(item.price)}</div>
            <p class="item-desc">${escapeHtml(item.description)}</p>
          </div>
          <a
            href="${getWhatsAppUrl(item.name, item.price)}"
            target="_blank"
            rel="noopener"
            class="btn btn-whatsapp btn-block"
          >
            Enquire on WhatsApp
          </a>
        </article>
      `
      )
      .join('');
  }

  async function fetchCatalog() {
    try {
      const params = new URLSearchParams();
      if (activeCategory !== 'All') params.append('category', activeCategory);
      if (searchQuery.trim() !== '') params.append('search', searchQuery.trim());

      const response = await fetch(`/api/catalog?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to load catalog');

      const data = await response.json();
      renderCatalog(data.items);
    } catch (error) {
      console.error('Catalog fetch error:', error);
      resultsCount.textContent = 'Unable to load catalog';
      catalogGrid.innerHTML = `
        <div class="empty-state">
          <p>Could not load catalog items right now. Please refresh or contact us on WhatsApp at +91 9900852416.</p>
        </div>
      `;
    }
  }

  categoryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    document.querySelectorAll('.tab-btn').forEach((tab) => {
      tab.classList.remove('active');
      tab.setAttribute('aria-selected', 'false');
    });

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    activeCategory = btn.dataset.category;
    fetchCatalog();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      fetchCatalog();
    }, 180);
  });

  clearSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchQuery = '';
    clearSearchBtn.classList.add('hidden');
    fetchCatalog();
    searchInput.focus();
  });

  inquiryForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('custName').value.trim();
    const phone = document.getElementById('custPhone').value.trim();
    const service = document.getElementById('custService').value;
    const message = document.getElementById('custMessage').value.trim();

    formFeedback.className = 'form-feedback hidden';

    if (!name || !phone || !message) {
      showFeedback('error', 'Please fill in your Name, Phone Number, and Message.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, service, message })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Submission failed.');
      }

      const waForwardText = `Hello RR LINKS! My inquiry ref is ${data.referenceId}.\nName: ${name}\nPhone: ${phone}\nService: ${service}\nMessage: ${message}`;
      const waForwardUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waForwardText)}`;

      formFeedback.className = 'form-feedback success';
      formFeedback.innerHTML = `
        <p>${escapeHtml(data.message)}</p>
        <a href="${waForwardUrl}" target="_blank" rel="noopener" class="btn btn-whatsapp btn-sm" style="margin-top:0.75rem;">
          Forward Inquiry on WhatsApp Now &rarr;
        </a>
      `;

      inquiryForm.reset();
    } catch (error) {
      showFeedback('error', error.message || 'Something went wrong. Please contact us on WhatsApp.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Inquiry';
    }
  });

  function showFeedback(type, text) {
    formFeedback.className = `form-feedback ${type}`;
    formFeedback.textContent = text;
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  fetchCatalog();
});
