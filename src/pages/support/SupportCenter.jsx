import { useState, useRef, useEffect } from 'react';
import { Search, MoreVertical, Paperclip, Smile, Send, Plus, FileText, Settings, CreditCard, X, ChevronDown } from 'lucide-react';
import '../../styles/support.css';

// ─── INITIAL DATA ────────────────────────────────────────────────────
const INITIAL_TICKETS = [
  {
    id: '#1024', status: 'Active', title: 'Data Export Issue',
    preview: "Hi Sarah, I'm having trouble exporting...", time: '2m ago',
    messages: [
      { id: 1, sender: 'Sarah Jenkins', time: '10:42 AM', text: "Hello! I see you're looking at the Q3 Sales Report. How can I assist you with the data export today?", isMe: false },
      { id: 2, sender: 'You', time: '10:44 AM', text: "Hi Sarah, I'm having trouble exporting the specific segment I filtered. The CSV comes out empty every time I try to download it.", isMe: true },
      { id: 3, sender: 'Sarah Jenkins', time: '10:45 AM', text: "I understand. This usually happens if the date range filter conflicts with the segment filter.", isMe: false, quickFix: { title: 'Quick Fix', text: 'Try clearing the "Region" filter before exporting, or ensure your date range includes Q3 data.' } },
    ],
  },
  {
    id: '#0988', status: 'Closed', title: 'Dashboard Widget Error',
    preview: 'Widget not loading correctly', time: 'Yesterday',
    messages: [
      { id: 1, sender: 'Sarah Jenkins', time: '9:10 AM', text: "Hi! I see you reported an issue with a Dashboard widget. Can you describe what you're seeing?", isMe: false },
      { id: 2, sender: 'You', time: '9:12 AM', text: "The sales chart widget keeps showing a loading spinner and never loads the data.", isMe: true },
      { id: 3, sender: 'Sarah Jenkins', time: '9:15 AM', text: "This was a known bug in the previous release. It has been fixed in the latest update. Please clear your browser cache and reload.", isMe: false },
      { id: 4, sender: 'You', time: '9:18 AM', text: "That worked! Thank you so much.", isMe: true },
      { id: 5, sender: 'Sarah Jenkins', time: '9:19 AM', text: "Great! This ticket will now be marked as Closed. Feel free to open a new one if the issue returns.", isMe: false },
    ],
  },
];

const ARTICLES = [
  { icon: <FileText size={15} />, title: 'How to export CSV reports', link: '#' },
  { icon: <Settings size={15} />, title: 'Managing user permissions', link: '#' },
  { icon: <CreditCard size={15} />, title: 'Billing cycle explanation', link: '#' },
];

// Agent auto-replies
const AUTO_REPLIES = [
  "Thank you for your message! I'm looking into this right now.",
  "I understand the issue. Let me check our system for more details.",
  "Could you please provide more details so I can assist you better?",
  "I've escalated this to our technical team. You'll hear back within 24 hours.",
  "Great news! I found a solution for your issue. Please try the steps I mentioned.",
  "I can see the problem now. This is a known issue and our team is working on a fix.",
];

// ─── NEW TICKET MODAL ─────────────────────────────────────────────────
function NewTicketModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({ title: '', category: '', description: '', priority: 'Medium' });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = 'Title is required.';
    if (!form.category) e.category = 'Please select a category.';
    if (!form.description.trim()) e.description = 'Description is required.';
    if (form.description.trim().length < 20) e.description = 'Please provide more details (min 20 chars).';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const ve = validate();
    if (Object.keys(ve).length > 0) { setErrors(ve); return; }
    onSubmit(form);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">Create New Ticket</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="input-group">
            <label className="input-label">Issue Title</label>
            <input className={`input-field ${errors.title ? 'input-err' : ''}`}
              placeholder="e.g. Chart not loading data"
              value={form.title} onChange={e => { setForm(f => ({ ...f, title: e.target.value })); setErrors(p => ({ ...p, title: '' })); }} />
            {errors.title && <span className="input-error-msg">{errors.title}</span>}
          </div>

          <div className="modal-row">
            <div className="input-group">
              <label className="input-label">Category</label>
              <select className={`input-field ${errors.category ? 'input-err' : ''}`}
                value={form.category} onChange={e => { setForm(f => ({ ...f, category: e.target.value })); setErrors(p => ({ ...p, category: '' })); }}>
                <option value="">Select category</option>
                <option>Data Export</option>
                <option>Dashboard</option>
                <option>Reports</option>
                <option>Payment</option>
                <option>Account</option>
                <option>Other</option>
              </select>
              {errors.category && <span className="input-error-msg">{errors.category}</span>}
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input-field" value={form.priority}
                onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
                <option>Urgent</option>
              </select>
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Description</label>
            <textarea className={`input-field modal-textarea ${errors.description ? 'input-err' : ''}`}
              placeholder="Describe your issue in detail..."
              value={form.description}
              onChange={e => { setForm(f => ({ ...f, description: e.target.value })); setErrors(p => ({ ...p, description: '' })); }} />
            {errors.description && <span className="input-error-msg">{errors.description}</span>}
          </div>

          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="modal-submit">Submit Ticket</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────
export default function SupportCenter() {
  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [activeTicketId, setActiveTicketId] = useState('#1024');
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [showSuccess, setShowSuccess] = useState('');
  const messagesEndRef = useRef();
  const inputRef = useRef();

  const activeTicket = tickets.find(t => t.id === activeTicketId);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTicket?.messages, isTyping]);

  const sendMessage = () => {
    if (!inputMsg.trim()) return;
    const newMsg = {
      id: Date.now(), sender: 'You',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: inputMsg.trim(), isMe: true,
    };

    // Add user message
    setTickets(prev => prev.map(t =>
      t.id === activeTicketId
        ? { ...t, messages: [...t.messages, newMsg], preview: inputMsg.trim().substring(0, 40) + '...', time: 'Just now' }
        : t
    ));
    setInputMsg('');

    // Show typing indicator after short delay
    setTimeout(() => setIsTyping(true), 600);

    // Auto reply after 2 seconds
    setTimeout(() => {
      setIsTyping(false);
      const reply = {
        id: Date.now() + 1,
        sender: 'Sarah Jenkins',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: AUTO_REPLIES[Math.floor(Math.random() * AUTO_REPLIES.length)],
        isMe: false,
      };
      setTickets(prev => prev.map(t =>
        t.id === activeTicketId ? { ...t, messages: [...t.messages, reply] } : t
      ));
    }, 2400);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleNewTicket = (form) => {
    const newTicket = {
      id: `#${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'Active',
      title: form.title,
      preview: form.description.substring(0, 40) + '...',
      time: 'Just now',
      messages: [
        {
          id: 1, sender: 'Sarah Jenkins',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          text: `Hello! I've received your ticket about "${form.title}". Our team will look into this right away. Priority: ${form.priority}.`,
          isMe: false,
        },
      ],
    };
    setTickets(prev => [newTicket, ...prev]);
    setActiveTicketId(newTicket.id);
    setShowNewTicket(false);
    setShowSuccess(`Ticket "${form.title}" created successfully!`);
    setTimeout(() => setShowSuccess(''), 3500);
    // TODO: Backend — supportService.createTicket(form)
  };

  const handleArticleClick = (title) => {
    setShowSuccess(`Opening article: "${title}" — Backend will load full article.`);
    setTimeout(() => setShowSuccess(''), 3000);
    // TODO: Backend — supportService.getArticle(title)
  };

  return (
    <div className="support-page">
      {/* Top Bar */}
      <div className="support-topbar">
        <div className="support-logo">
          <div className="support-logo-icon">📊</div>
          <span>Smart Analytics</span>
        </div>
        <div className="support-topbar-right">
          <button className="support-topbar-btn">🔔</button>
          <div className="support-topbar-avatar">A</div>
        </div>
      </div>

      {/* Success Toast */}
      {showSuccess && (
        <div className="support-toast">✅ {showSuccess}</div>
      )}

      <div className="support-body">
        {/* LEFT SIDEBAR */}
        <aside className="support-sidebar">
          <div className="support-sidebar-inner">
            <h2 className="support-panel-title">Support Center</h2>
            <p className="support-panel-sub">Manage your tickets and FAQs</p>

            <div className="support-tickets-header">
              <span className="support-section-label">RECENT TICKETS</span>
              <button className="view-all-btn">View All</button>
            </div>

            {tickets.map(t => (
              <div key={t.id}
                className={`support-ticket ${activeTicketId === t.id ? 'active' : ''} ${t.status === 'Active' ? 'is-active' : ''}`}
                onClick={() => setActiveTicketId(t.id)}>
                <div className="ticket-top">
                  <span className={`ticket-id ${t.status === 'Active' ? 'active-id' : 'closed-id'}`}>
                    {t.id} — {t.status}
                  </span>
                  <span className="ticket-time">{t.time}</span>
                </div>
                <p className="ticket-title">{t.title}</p>
                <p className="ticket-preview">{t.preview}</p>
              </div>
            ))}

            <div className="support-articles-header">
              <span className="support-section-label">SUGGESTED ARTICLES</span>
            </div>
            {ARTICLES.map((a, i) => (
              <button key={i} className="support-article" onClick={() => handleArticleClick(a.title)}>
                <span className="support-article-icon">{a.icon}</span>
                {a.title}
              </button>
            ))}
          </div>

          <div className="support-new-ticket">
            <button className="new-ticket-btn" onClick={() => setShowNewTicket(true)}>
              <Plus size={16} /> New Ticket
            </button>
          </div>
        </aside>

        {/* CHAT AREA */}
        <div className="support-chat">
          {/* Chat Header */}
          <div className="chat-header-bar">
            <div className="chat-agent-info">
              <div className="chat-agent-avatar">SJ</div>
              <div>
                <p className="chat-agent-name">Sarah Jenkins</p>
                <p className="chat-agent-role">
                  Senior Analytics Specialist
                  <span className="online-dot" style={{ marginLeft: 6 }} />
                  <span className="online-text"> Online</span>
                </p>
              </div>
            </div>
            <div className="chat-header-actions">
              <button className="chat-action-btn"><Search size={17} /></button>
              <button className="chat-action-btn"><MoreVertical size={17} /></button>
            </div>
          </div>

          {/* Messages */}
          <div className="chat-messages">
            <div className="chat-date-label">
              {activeTicket?.status === 'Closed' ? '🔒 This ticket is closed' : 'Today, Oct 24'}
            </div>
            <div className="chat-secure-note">
              🔒 This conversation is secure and recorded for quality assurance.
            </div>

            {activeTicket?.messages.map(msg => (
              <div key={msg.id} className={`chat-msg-wrap ${msg.isMe ? 'me' : 'them'}`}>
                {!msg.isMe && <div className="msg-avatar">SJ</div>}
                <div className="msg-content-col">
                  {!msg.isMe && (
                    <span className="msg-sender">{msg.sender}
                      <span className="msg-time"> {msg.time}</span>
                    </span>
                  )}
                  {msg.isMe && (
                    <span className="msg-time right-time">{msg.time} You</span>
                  )}
                  <div className={`msg-bubble ${msg.isMe ? 'bubble-me' : 'bubble-them'}`}>
                    {msg.text}
                    {msg.quickFix && (
                      <div className="quick-fix-card">
                        <span className="quick-fix-icon">💡</span>
                        <div>
                          <p className="quick-fix-title">{msg.quickFix.title}</p>
                          <p className="quick-fix-text">{msg.quickFix.text}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                {msg.isMe && <div className="msg-avatar me-avatar">A</div>}
              </div>
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="chat-msg-wrap them">
                <div className="msg-avatar">SJ</div>
                <div className="typing-indicator">
                  <span /><span /><span />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-area">
            {activeTicket?.status === 'Closed' ? (
              <div className="chat-closed-bar">
                🔒 This ticket is closed.
                <button className="chat-reopen-btn" onClick={() => {
                  setTickets(prev => prev.map(t => t.id === activeTicketId ? { ...t, status: 'Active' } : t));
                }}>Reopen Ticket</button>
              </div>
            ) : (
              <>
                <div className="chat-input-form">
                  <button type="button" className="chat-input-btn"><Paperclip size={18} /></button>
                  <textarea
                    ref={inputRef}
                    value={inputMsg}
                    onChange={e => setInputMsg(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Type your message here..."
                    className="chat-input"
                    rows={1}
                  />
                  <button type="button" className="chat-input-btn"><Smile size={18} /></button>
                  <button type="button" className="chat-send-btn" onClick={sendMessage}>
                    <Send size={16} />
                  </button>
                </div>
                <p className="chat-input-hint">Press Enter to send, Shift + Enter for new line</p>
              </>
            )}
          </div>

          {!activeTicket?.status === 'Closed' && (
            <div className="agent-typing-bar">
              <span className="online-dot" /> Agent is typing...
            </div>
          )}
        </div>
      </div>

      {/* New Ticket Modal */}
      {showNewTicket && (
        <NewTicketModal
          onClose={() => setShowNewTicket(false)}
          onSubmit={handleNewTicket}
        />
      )}
    </div>
  );
}