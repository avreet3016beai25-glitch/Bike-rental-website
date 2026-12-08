import React, { useState, useMemo, useEffect } from 'react';
import { CITIES_DATA, FAQS_DATA } from '../data/rydoData';
import { useRydo } from '../context/RydoContext';

const ISSUE_CATEGORIES = [
  'Booking & Tariff',
  'KYC & License Help',
  'Refund & Invoice',
  'Roadside Assistance',
  'Corporate Fleet'
];

export default function ContactPage() {
  const { tickets, addSupportTicket, showToast } = useRydo();
  const [activeCategory, setActiveCategory] = useState('all');
  const [faqSearch, setFaqSearch] = useState('');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const [ticketForm, setTicketForm] = useState({
    name: '',
    email: '',
    city: 'Bengaluru',
    category: 'Booking & Tariff',
    subject: '',
    message: ''
  });

  useEffect(() => {
    document.title = '24/7 Help Center & Rider Support | Rydo';
  }, []);

  const filteredFaqs = useMemo(() => {
    return FAQS_DATA.filter(f => {
      const matchCat = activeCategory === 'all' || f.category === activeCategory;
      const matchQuery =
        !faqSearch ||
        f.q.toLowerCase().includes(faqSearch.toLowerCase()) ||
        f.a.toLowerCase().includes(faqSearch.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [activeCategory, faqSearch]);

  function handleTicketSubmit(e) {
    e.preventDefault();
    if (!ticketForm.name || !ticketForm.email || !ticketForm.message) {
      showToast('Please complete all required fields.', 'error');
      return;
    }

    const newTicket = {
      id: `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      category: ticketForm.category,
      status: 'Open',
      subject: ticketForm.subject || ticketForm.category,
      city: ticketForm.city
    };

    addSupportTicket(newTicket);
    setTicketForm({
      name: '',
      email: '',
      city: 'Bengaluru',
      category: 'Booking & Tariff',
      subject: '',
      message: ''
    });
    showToast(`Support ticket ${newTicket.id} generated! Our team will respond within 2 hours.`);
  }

  return (
    <main className="contact-page-container">
      <header className="page-heading centered">
        <div className="eyebrow">
          <i className="fa-solid fa-headset" /> 24/7 CUSTOMER CARE
        </div>
        <h1>Help Center &amp; Rider Support</h1>
        <p>
          Find quick answers to common rental questions, raise an instant support ticket, or connect directly with our pickup stations across India.
        </p>
      </header>

      <div className="contact-channels-grid">
        <div className="contact-channel-card">
          <div className="channel-icon">
            <i className="fa-solid fa-phone-volume" />
          </div>
          <h3>Toll-Free Helpline</h3>
          <p>
            Available 24 hours a day, 7 days a week for immediate roadside and reservation support.
          </p>
          <a href="tel:1800-RYDO-BIKE" className="channel-link">
            1800-RYDO-BIKE
          </a>
        </div>

        <div className="contact-channel-card">
          <div className="channel-icon">
            <i className="fa-solid fa-envelope" />
          </div>
          <h3>Email Support</h3>
          <p>For formal invoice inquiries, corporate bookings, and refund tracking.</p>
          <a href="mailto:support@rydo.in" className="channel-link">
            support@rydo.in
          </a>
        </div>

        <div className="contact-channel-card">
          <div className="channel-icon">
            <i className="fa-brands fa-whatsapp" />
          </div>
          <h3>WhatsApp Hotline</h3>
          <p>Quick document check, location pins, and key handover coordination.</p>
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noreferrer"
            className="channel-link"
          >
            +91 98765 43210
          </a>
        </div>
      </div>

      <section className="faqs-section">
        <div className="section-header">
          <div>
            <h3>
              <i className="fa-solid fa-circle-question" /> Frequently Asked Questions
            </h3>
            <p>Everything you need to know about our self-drive bike rental terms.</p>
          </div>
        </div>

        <div className="faq-controls-row">
          <div className="faq-search-input-wrap">
            <i className="fa-solid fa-magnifying-glass" />
            <input
              type="text"
              placeholder="Search questions about KYC, deposit, fuel, helmets..."
              value={faqSearch}
              onChange={e => setFaqSearch(e.target.value)}
            />
          </div>

          <div className="faq-cat-pills">
            {[
              { id: 'all', label: 'All FAQs' },
              { id: 'booking', label: 'Bookings' },
              { id: 'deposit', label: 'Zero Deposit' },
              { id: 'breakdown', label: 'Breakdown & SOS' },
              { id: 'cancellation', label: 'Refunds' }
            ].map(p => (
              <button
                key={p.id}
                type="button"
                className={`category-pill${activeCategory === p.id ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="faq-accordion-list">
          {filteredFaqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className={`faq-accordion-item${isOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="faq-question-btn"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                >
                  <span>{faq.q}</span>
                  <i className={`fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}`} />
                </button>
                {isOpen && (
                  <div className="faq-answer-body">
                    <p>{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="ticket-desk-section">
        <div className="ticket-grid">
          <form onSubmit={handleTicketSubmit} className="ticket-form-card">
            <h3>
              <i className="fa-solid fa-ticket" /> Raise an Instant Support Ticket
            </h3>
            <p>Fill in your inquiry details and receive an immediate reference tracking number.</p>

            <div className="modal-form-grid">
              <div className="modal-field">
                <label>Your Full Name</label>
                <input
                  type="text"
                  value={ticketForm.name}
                  onChange={e => setTicketForm({ ...ticketForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="modal-field">
                <label>Email Address</label>
                <input
                  type="email"
                  value={ticketForm.email}
                  onChange={e => setTicketForm({ ...ticketForm, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="modal-form-grid">
              <div className="modal-field">
                <label>Pickup Hub City</label>
                <select
                  value={ticketForm.city}
                  onChange={e => setTicketForm({ ...ticketForm, city: e.target.value })}
                >
                  {CITIES_DATA.map(c => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-field">
                <label>Issue Category</label>
                <select
                  value={ticketForm.category}
                  onChange={e => setTicketForm({ ...ticketForm, category: e.target.value })}
                >
                  {ISSUE_CATEGORIES.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-field">
              <label>Subject</label>
              <input
                type="text"
                placeholder="Brief summary of issue"
                value={ticketForm.subject}
                onChange={e => setTicketForm({ ...ticketForm, subject: e.target.value })}
              />
            </div>

            <div className="modal-field">
              <label>Detailed Message</label>
              <textarea
                rows={4}
                placeholder="Describe your query or requirement..."
                value={ticketForm.message}
                onChange={e => setTicketForm({ ...ticketForm, message: e.target.value })}
                className="review-textarea"
                required
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              style={{ width: '100%', marginTop: '10px' }}
            >
              <i className="fa-solid fa-paper-plane" /> Submit Support Ticket
            </button>
          </form>

          <div className="recent-tickets-card">
            <h3>
              <i className="fa-solid fa-clock-rotate-left" /> Your Recent Support Tickets
            </h3>
            <p>Track resolution status for inquiries submitted from this browser.</p>

            {tickets.length > 0 ? (
              <div className="tickets-list">
                {tickets.map(t => (
                  <div key={t.id} className="ticket-item">
                    <div className="ticket-item-top">
                      <span className="tkt-id">{t.id}</span>
                      <span className={`tkt-status-badge ${t.status ? t.status.toLowerCase() : 'open'}`}>
                        {t.status || 'Open'}
                      </span>
                    </div>
                    <h4>{t.subject || t.category}</h4>
                    <p>{`${t.category} · ${t.city} · ${t.date}`}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-tickets-box">
                <i className="fa-solid fa-inbox" />
                <p>No support tickets raised yet.</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
