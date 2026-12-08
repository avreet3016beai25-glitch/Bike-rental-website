import React, { useState } from 'react';

const FAQS = [
  { q: 'Required documents?', a: 'You need an original 2-Wheeler Driving License and Aadhaar / Passport for quick digital KYC at pickup.' },
  { q: 'Zero deposit policy?', a: 'Zero security deposit applies to all Aadhaar-verified riders. Complete instant KYC in 60 seconds with 0 deposit.' },
  { q: 'Are helmets included?', a: 'Yes! Two sanitized, ISI-certified helmets are complimentary with every motorcycle and scooter rental.' },
  { q: 'Fuel policy?', a: 'We provide enough fuel to reach the nearest pump. Please return the bike at the same fuel level you received it.' },
  { q: 'Interstate touring?', a: 'Yes! All Rydo bikes come with all-India permits. 24/7 roadside assistance is active nationwide.' }
];

export default function RydoAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Namaste! I am your Rydo Ride Assistant. How can I help your two-wheeler adventure today?'
    }
  ]);

  function handleSend(textToSend) {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMsg = { id: Date.now(), sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');

    setTimeout(() => {
      let reply =
        'Thank you for your inquiry! Our customer support hub is available 24/7. You can also call our toll-free hotline at 1800-RYDO-BIKE.';
      const lower = query.toLowerCase();

      if (lower.includes('document') || lower.includes('license') || lower.includes('aadhaar')) {
        reply =
          'For vehicle pickup, please bring: 1) Original Valid Driving License, and 2) Aadhaar card / Passport. Digital copies on DigiLocker are also accepted!';
      } else if (lower.includes('deposit') || lower.includes('money') || lower.includes('security')) {
        reply =
          'Rydo offers 100% Zero Security Deposit on all bikes for verified riders. Complete digital Aadhaar KYC and ride away without locking any deposit funds!';
      } else if (lower.includes('helmet') || lower.includes('safety') || lower.includes('gear')) {
        reply =
          'Safety first! We provide 2 ISI-certified helmets with every rental at no additional charge. Sanitized rain jackets and gloves are also available as add-ons.';
      } else if (lower.includes('fuel') || lower.includes('petrol')) {
        reply =
          'We deliver bikes with adequate fuel to reach the nearest petrol bunk. Please return the bike with equivalent fuel level to avoid refueling fees.';
      } else if (lower.includes('cancel') || lower.includes('refund')) {
        reply =
          'Free cancellation up to 6 hours before scheduled pickup time! Full refund will be automatically processed to your original payment mode.';
      } else if (lower.includes('city') || lower.includes('goa') || lower.includes('bengaluru') || lower.includes('leh')) {
        reply =
          'We operate primary pickup hubs across Bengaluru, Goa, New Delhi, Mumbai, and Leh-Ladakh with 24/7 roadside assistance across all routes!';
      }

      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: reply }]);
    }, 600);
  }

  return (
    <div className="chatbot-wrapper">
      {!isOpen ? (
        <button
          type="button"
          className="chat-floating-trigger"
          onClick={() => setIsOpen(true)}
          aria-label="Open Rydo Support Chat"
        >
          <i className="fa-solid fa-headset" />
          <span className="chat-trigger-text">Need Help? Chat with us</span>
        </button>
      ) : (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-title">
              <span className="chat-bot-avatar">
                <i className="fa-solid fa-motorcycle" />
              </span>
              <div>
                <strong>Rydo Assistant</strong>
                <p>● Online · Instant Replies</p>
              </div>
            </div>
            <button
              type="button"
              className="chat-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chat"
            >
              <i className="fa-solid fa-xmark" />
            </button>
          </div>

          <div className="chat-messages">
            {messages.map(m => (
              <div key={m.id} className={`chat-bubble chat-bubble-${m.sender}`}>
                {m.text}
              </div>
            ))}

            <div className="chat-quick-faqs">
              <p>Quick Questions:</p>
              {FAQS.map((faq, i) => (
                <button
                  key={i}
                  type="button"
                  className="faq-chip"
                  onClick={() => handleSend(faq.q)}
                >
                  {faq.q}
                </button>
              ))}
            </div>
          </div>

          <form
            className="chat-input-row"
            onSubmit={e => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              placeholder="Ask about KYC, deposit, fuel..."
              value={input}
              onChange={e => setInput(e.target.value)}
              className="chat-input"
            />
            <button type="submit" className="chat-send-btn" aria-label="Send">
              <i className="fa-solid fa-paper-plane" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
