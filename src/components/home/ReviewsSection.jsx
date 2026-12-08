import React, { useState } from 'react';
import { BIKES_DATA, CITIES_DATA } from '../../data/rydoData';
import { useRydo } from '../../context/RydoContext';

function AddReviewModal({ onClose }) {
  const { addReview, showToast } = useRydo();
  const [name, setName] = useState('');
  const [city, setCity] = useState('Bengaluru');
  const [bike, setBike] = useState(BIKES_DATA[0].name);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || !comment.trim()) {
      showToast('Please fill in your name and review comment.', 'error');
      return;
    }

    addReview({
      id: Date.now(),
      name: name.trim(),
      city,
      bike,
      rating,
      date: 'Just now',
      comment: comment.trim()
    });
    showToast('Review submitted! Thank you for your feedback.');
    onClose();
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-dialog" onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>

        <div className="modal-header">
          <div className="modal-badge">RIDER FEEDBACK</div>
          <h2>Share Your Rydo Experience</h2>
          <p>Help other riders pick the best ride for their adventures.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-field" style={{ marginBottom: '14px' }}>
            <label>Your Full Name</label>
            <input
              type="text"
              placeholder="e.g. Vikram Seth"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div className="modal-form-grid" style={{ marginBottom: '14px' }}>
            <div className="modal-field">
              <label>Pickup Hub City</label>
              <select value={city} onChange={e => setCity(e.target.value)}>
                {CITIES_DATA.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-field">
              <label>Motorcycle Rented</label>
              <select value={bike} onChange={e => setBike(e.target.value)}>
                {BIKES_DATA.map(b => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-field" style={{ marginBottom: '14px' }}>
            <label>Your Rating</label>
            <div className="star-picker">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn${rating >= star ? ' is-lit' : ''}`}
                  onClick={() => setRating(star)}
                >
                  <i className="fa-solid fa-star" />
                </button>
              ))}
            </div>
          </div>

          <div className="modal-field" style={{ marginBottom: '20px' }}>
            <label>Your Review Comments</label>
            <textarea
              rows={3}
              placeholder="How was vehicle performance, pickup experience, and helmet sanitation?"
              value={comment}
              onChange={e => setComment(e.target.value)}
              className="review-textarea"
              required
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            Submit Review
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ReviewsSection() {
  const { reviews } = useRydo();
  const [showAddReviewModal, setShowAddReviewModal] = useState(false);

  return (
    <section className="section reviews-section" id="reviews">
      <div className="section-header" style={{ flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="badge-pill">
            <i className="fa-solid fa-star" /> VERIFIED EXPERIENCES
          </div>
          <h2>Loved by 50,000+ Indian Bikers</h2>
          <p>Read genuine feedback from riders across Bengaluru, Goa, Ladakh, and Mumbai.</p>
        </div>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setShowAddReviewModal(true)}
        >
          <i className="fa-solid fa-pen-to-square" /> Write a Review
        </button>
      </div>

      <div className="reviews-grid">
        {reviews.map(r => (
          <div key={r.id} className="review-card">
            <div className="review-stars">
              {Array.from({ length: r.rating }).map((_, i) => (
                <i key={i} className="fa-solid fa-star" />
              ))}
            </div>
            <p className="review-comment">{`"${r.comment}"`}</p>
            <div className="review-author-row">
              <div className="review-author-avatar">{r.name.charAt(0)}</div>
              <div>
                <h4 className="author-name">{r.name}</h4>
                <span className="author-bike">{`${r.bike} · ${r.city}`}</span>
              </div>
              <span className="verified-check" title="Verified Rental">
                <i className="fa-solid fa-circle-check" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {showAddReviewModal && (
        <AddReviewModal onClose={() => setShowAddReviewModal(false)} />
      )}
    </section>
  );
}
