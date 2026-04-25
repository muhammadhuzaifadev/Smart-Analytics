import { useState } from 'react';
import { Pencil, Trash2, CreditCard, Wallet, Shield, Building2, Check, X, AlertTriangle } from 'lucide-react';
import Button from '../../components/common/Button';
import '../../styles/payment.css';

// ─── INITIAL CARDS ────────────────────────────────────────────────────
const INITIAL_CARDS = [
  { id: 1, type: 'visa',       label: 'Visa',       last4: '4242', expiry: '12/2026', name: 'Admin User',    added: 'Jan 12, 2024', isDefault: true  },
  { id: 2, type: 'mastercard', label: 'Mastercard', last4: '8834', expiry: '09/2025', name: 'Admin User',    added: 'Mar 5, 2024',  isDefault: false },
  { id: 3, type: 'jazzcash',   label: 'JazzCash',   last4: '0300', expiry: '—',       name: '0300 •••• 123', added: 'Apr 1, 2024',  isDefault: false },
];

const CARD_COLORS = {
  visa:       'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
  mastercard: 'linear-gradient(135deg, #eb5757 0%, #b91c1c 100%)',
  jazzcash:   'linear-gradient(135deg, #7c3aed 0%, #4c1d95 100%)',
};

const CARD_LOGOS = {
  visa:       <span className="card-logo visa">VISA</span>,
  mastercard: <span className="card-logo mc">MC</span>,
  jazzcash:   <span className="card-logo jc">JC</span>,
};

// ─── AUTO FORMAT HELPERS ──────────────────────────────────────────────
function formatCardNumber(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}
function formatExpiry(val) {
  const d = val.replace(/\D/g, '').slice(0, 4);
  if (d.length >= 3) return d.slice(0, 2) + ' / ' + d.slice(2);
  return d;
}
function detectCardType(num) {
  const n = num.replace(/\s/g, '');
  if (n.startsWith('4')) return 'visa';
  if (n.startsWith('5')) return 'mastercard';
  return null;
}

// ─── CONFIRM DELETE MODAL ─────────────────────────────────────────────
function ConfirmModal({ card, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-modal" onClick={e => e.stopPropagation()}>
        <div className="confirm-icon"><AlertTriangle size={28} color="#f59e0b" /></div>
        <h3 className="confirm-title">Remove Payment Method?</h3>
        <p className="confirm-msg">
          Are you sure you want to remove <strong>{card.label} ending in {card.last4}</strong>?
          This action cannot be undone.
        </p>
        <div className="confirm-actions">
          <button className="modal-cancel" onClick={onCancel}>Cancel</button>
          <button className="confirm-delete-btn" onClick={onConfirm}>Yes, Remove</button>
        </div>
      </div>
    </div>
  );
}

// ─── CARD VISUAL ──────────────────────────────────────────────────────
function CardVisual({ form, detectedType }) {
  const displayNum = form.cardNumber
    ? form.cardNumber.padEnd(19, '•').replace(/ /g, '').replace(/(.{4})/g, '$1 ').trim()
    : '•••• •••• •••• ••••';
  const displayName = form.name || 'CARDHOLDER NAME';
  const displayExp = form.expiry || 'MM / YY';
  const type = detectedType || 'visa';

  return (
    <div className="card-visual" style={{ background: CARD_COLORS[type] }}>
      <div className="card-visual-top">
        <div className="card-chip">
          <div className="chip-line" /><div className="chip-line" />
        </div>
        {CARD_LOGOS[type]}
      </div>
      <p className="card-visual-num">{displayNum}</p>
      <div className="card-visual-bottom">
        <div>
          <p className="card-visual-label">Card Holder</p>
          <p className="card-visual-value">{displayName.toUpperCase()}</p>
        </div>
        <div>
          <p className="card-visual-label">Expires</p>
          <p className="card-visual-value">{displayExp}</p>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN ─────────────────────────────────────────────────────────────
export default function PaymentMethods() {
  const [cards, setCards] = useState(INITIAL_CARDS);
  const [activeTab, setActiveTab] = useState('Card');
  const [form, setForm] = useState({ cardNumber: '', expiry: '', cvv: '', name: '', walletPhone: '', bankName: '', accountNo: '', accountTitle: '' });
  const [errors, setErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [showCvv, setShowCvv] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const detectedType = detectCardType(form.cardNumber);

  // ── Validation ──
  const validateCard = () => {
    const e = {};
    const rawNum = form.cardNumber.replace(/\s/g, '');
    if (!rawNum || rawNum.length < 16) e.cardNumber = 'Enter a valid 16-digit card number.';
    const expParts = form.expiry.replace(/\s/g, '').split('/');
    if (!form.expiry || expParts.length < 2 || expParts[0] > 12 || expParts[0] < 1) e.expiry = 'Enter a valid expiry date (MM / YY).';
    if (!form.cvv || form.cvv.length < 3) e.cvv = 'CVV must be 3–4 digits.';
    if (!form.name.trim()) e.name = 'Cardholder name is required.';
    return e;
  };

  const validateWallet = () => {
    const e = {};
    if (!form.walletPhone.trim() || form.walletPhone.replace(/\D/g,'').length < 10) e.walletPhone = 'Enter a valid phone number.';
    return e;
  };

  const validateBank = () => {
    const e = {};
    if (!form.bankName.trim()) e.bankName = 'Bank name is required.';
    if (!form.accountNo.trim() || form.accountNo.length < 8) e.accountNo = 'Enter a valid account number.';
    if (!form.accountTitle.trim()) e.accountTitle = 'Account title is required.';
    return e;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let ve = {};
    if (activeTab === 'Card') ve = validateCard();
    else if (activeTab === 'Wallet') ve = validateWallet();
    else ve = validateBank();

    if (Object.keys(ve).length > 0) { setErrors(ve); return; }

    // Build new card object
    const rawNum = form.cardNumber.replace(/\s/g, '');
    const newCard = {
      id: Date.now(),
      type: detectedType || 'visa',
      label: activeTab === 'Card' ? (detectedType === 'mastercard' ? 'Mastercard' : 'Visa')
           : activeTab === 'Wallet' ? 'JazzCash' : form.bankName,
      last4: activeTab === 'Card' ? rawNum.slice(-4)
           : activeTab === 'Wallet' ? form.walletPhone.slice(-4) : form.accountNo.slice(-4),
      expiry: activeTab === 'Card' ? form.expiry : '—',
      name: activeTab === 'Card' ? form.name : form.accountTitle || form.walletPhone,
      added: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      isDefault: cards.length === 0,
    };

    setCards(prev => [...prev, newCard]);
    setForm({ cardNumber: '', expiry: '', cvv: '', name: '', walletPhone: '', bankName: '', accountNo: '', accountTitle: '' });
    setErrors({});
    setSuccessMsg(`${newCard.label} ending in ${newCard.last4} added successfully!`);
    setTimeout(() => setSuccessMsg(''), 3500);
    // TODO: Backend — paymentService.addCard(newCard)
  };

  const setDefault = (id) => {
    setCards(prev => prev.map(c => ({ ...c, isDefault: c.id === id })));
    const card = cards.find(c => c.id === id);
    setSuccessMsg(`${card.label} ending in ${card.last4} set as default.`);
    setTimeout(() => setSuccessMsg(''), 2500);
    // TODO: Backend — paymentService.setDefault(id)
  };

  const deleteCard = (id) => {
    setCards(prev => prev.filter(c => c.id !== id));
    setConfirmDelete(null);
    setSuccessMsg('Payment method removed successfully.');
    setTimeout(() => setSuccessMsg(''), 2500);
    // TODO: Backend — paymentService.deleteCard(id)
  };

  const handleCardNumChange = (e) => {
    setForm(f => ({ ...f, cardNumber: formatCardNumber(e.target.value) }));
    setErrors(p => ({ ...p, cardNumber: '' }));
  };
  const handleExpiryChange = (e) => {
    setForm(f => ({ ...f, expiry: formatExpiry(e.target.value) }));
    setErrors(p => ({ ...p, expiry: '' }));
  };

  return (
    <div className="payment-page">
      {/* Top bar */}
      <div className="payment-topbar">
        <div className="payment-logo">
          <div className="payment-logo-icon">◆</div>
          <span>Smart Analytics</span>
        </div>
        <div className="payment-topbar-avatar">A</div>
      </div>

      {/* Success Toast */}
      {successMsg && <div className="payment-toast">✅ {successMsg}</div>}

      <div className="payment-body">
        {/* ── LEFT: Saved Cards ── */}
        <div className="payment-left">
          <h1 className="payment-title">Payment Methods</h1>
          <p className="payment-subtitle">Manage your payment instruments and billing details securely. Your primary method will be used for automatic renewals.</p>

          <h3 className="payment-section-title">Saved Cards & Wallets</h3>

          {cards.length === 0 && (
            <div className="payment-empty">No payment methods saved yet.</div>
          )}

          <div className="saved-cards">
            {cards.map(card => (
              <div key={card.id} className={`saved-card ${card.isDefault ? 'is-default' : ''}`}>
                {card.isDefault && <span className="default-badge">DEFAULT</span>}
                <div className="saved-card-inner">
                  <div className="saved-card-logo">{CARD_LOGOS[card.type] || <span className="card-logo jc">BK</span>}</div>
                  <div className="saved-card-info">
                    <p className="saved-card-label">{card.label} •••• {card.last4}</p>
                    <p className="saved-card-meta">
                      {card.expiry !== '—' ? `Expires ${card.expiry}` : card.name}
                      {card.added ? ` • Added ${card.added}` : ''}
                    </p>
                  </div>
                  <div className="saved-card-actions">
                    {!card.isDefault && (
                      <button className="card-action-btn text-btn" onClick={() => setDefault(card.id)}>
                        <Check size={13} /> Set Default
                      </button>
                    )}
                    {card.isDefault
                      ? <button className="card-action-btn icon-btn" onClick={() => setEditingId(card.id)}><Pencil size={14} /></button>
                      : <button className="card-action-btn icon-btn danger" onClick={() => setConfirmDelete(card)}><Trash2 size={14} /></button>
                    }
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── RIGHT: Add Form ── */}
        <div className="payment-right">
          <div className="add-payment-card">
            <h3 className="add-payment-title">Add Payment Method</h3>

            <div className="payment-tabs">
              {[
                { label: 'Card',   icon: <CreditCard size={14} /> },
                { label: 'Wallet', icon: <Wallet size={14} /> },
                { label: 'Bank',   icon: <Building2 size={14} /> },
              ].map(t => (
                <button key={t.label} className={`payment-tab ${activeTab === t.label ? 'active' : ''}`}
                  onClick={() => { setActiveTab(t.label); setErrors({}); }}>
                  {t.icon} {t.label}
                </button>
              ))}
            </div>

            <form className="add-payment-form" onSubmit={handleSubmit}>
              {/* ── Card Tab ── */}
              {activeTab === 'Card' && (
                <>
                  <CardVisual form={form} detectedType={detectedType} />

                  <div className="input-group">
                    <label className="input-label">Card Number</label>
                    <div style={{ position: 'relative' }}>
                      <CreditCard size={15} className="field-icon-left" />
                      <input
                        value={form.cardNumber} onChange={handleCardNumChange}
                        placeholder="0000 0000 0000 0000"
                        className={`input-field has-left-icon ${errors.cardNumber ? 'input-err' : form.cardNumber.replace(/\s/g,'').length === 16 ? 'input-ok' : ''}`}
                        maxLength={19} inputMode="numeric" />
                      {form.cardNumber.replace(/\s/g,'').length === 16 && <Check size={14} className="field-icon-right ok" />}
                    </div>
                    {errors.cardNumber && <span className="input-error-msg">{errors.cardNumber}</span>}
                  </div>

                  <div className="add-payment-row">
                    <div className="input-group">
                      <label className="input-label">Expiry Date</label>
                      <input value={form.expiry} onChange={handleExpiryChange}
                        placeholder="MM / YY" inputMode="numeric"
                        className={`input-field ${errors.expiry ? 'input-err' : ''}`} maxLength={7} />
                      {errors.expiry && <span className="input-error-msg">{errors.expiry}</span>}
                    </div>
                    <div className="input-group">
                      <label className="input-label">CVV / CVC</label>
                      <div style={{ position: 'relative' }}>
                        <span className="field-icon-left" style={{ fontSize: 14 }}>🔒</span>
                        <input
                          value={form.cvv} type={showCvv ? 'text' : 'password'}
                          onChange={e => { setForm(f => ({ ...f, cvv: e.target.value.replace(/\D/g,'').slice(0,4) })); setErrors(p => ({...p, cvv:''})); }}
                          placeholder="•••"
                          className={`input-field has-left-icon ${errors.cvv ? 'input-err' : ''}`}
                          maxLength={4} inputMode="numeric" />
                        <button type="button" className="cvv-toggle" onClick={() => setShowCvv(v => !v)}>
                          {showCvv ? '🙈' : '👁'}
                        </button>
                      </div>
                      {errors.cvv && <span className="input-error-msg">{errors.cvv}</span>}
                    </div>
                  </div>

                  <div className="input-group">
                    <label className="input-label">Cardholder Name</label>
                    <input value={form.name}
                      onChange={e => { setForm(f => ({ ...f, name: e.target.value })); setErrors(p => ({...p, name:''})); }}
                      placeholder="e.g. John Doe"
                      className={`input-field ${errors.name ? 'input-err' : ''}`} />
                    {errors.name && <span className="input-error-msg">{errors.name}</span>}
                  </div>
                </>
              )}

              {/* ── Wallet Tab ── */}
              {activeTab === 'Wallet' && (
                <>
                  <div className="wallet-options">
                    {['JazzCash', 'EasyPaisa', 'NayaPay'].map(w => (
                      <label key={w} className="wallet-option">
                        <input type="radio" name="wallet" value={w}
                          checked={form.walletType === w}
                          onChange={() => setForm(f => ({ ...f, walletType: w }))} />
                        <span>{w}</span>
                      </label>
                    ))}
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone Number</label>
                    <input value={form.walletPhone}
                      onChange={e => { setForm(f => ({ ...f, walletPhone: e.target.value })); setErrors(p => ({...p, walletPhone:''})); }}
                      placeholder="03XX XXXX XXX" inputMode="numeric"
                      className={`input-field ${errors.walletPhone ? 'input-err' : ''}`} />
                    {errors.walletPhone && <span className="input-error-msg">{errors.walletPhone}</span>}
                  </div>
                  <div className="wallet-note">A verification OTP will be sent to this number.</div>
                </>
              )}

              {/* ── Bank Tab ── */}
              {activeTab === 'Bank' && (
                <>
                  <div className="input-group">
                    <label className="input-label">Bank Name</label>
                    <select value={form.bankName}
                      onChange={e => { setForm(f => ({ ...f, bankName: e.target.value })); setErrors(p => ({...p, bankName:''})); }}
                      className={`input-field ${errors.bankName ? 'input-err' : ''}`}>
                      <option value="">Select bank</option>
                      <option>HBL</option><option>UBL</option><option>MCB</option>
                      <option>Allied Bank</option><option>Meezan Bank</option><option>Bank Alfalah</option>
                    </select>
                    {errors.bankName && <span className="input-error-msg">{errors.bankName}</span>}
                  </div>
                  <div className="input-group">
                    <label className="input-label">Account Number / IBAN</label>
                    <input value={form.accountNo}
                      onChange={e => { setForm(f => ({ ...f, accountNo: e.target.value })); setErrors(p => ({...p, accountNo:''})); }}
                      placeholder="PK00 XXXX 0000 0000 0000 0000"
                      className={`input-field ${errors.accountNo ? 'input-err' : ''}`} />
                    {errors.accountNo && <span className="input-error-msg">{errors.accountNo}</span>}
                  </div>
                  <div className="input-group">
                    <label className="input-label">Account Title</label>
                    <input value={form.accountTitle}
                      onChange={e => { setForm(f => ({ ...f, accountTitle: e.target.value })); setErrors(p => ({...p, accountTitle:''})); }}
                      placeholder="e.g. Muhammad Ali"
                      className={`input-field ${errors.accountTitle ? 'input-err' : ''}`} />
                    {errors.accountTitle && <span className="input-error-msg">{errors.accountTitle}</span>}
                  </div>
                </>
              )}

              <div className="payment-secure-note">
                <Shield size={14} color="#2563eb" />
                <span>Your payment info is stored securely with industry-standard encryption.</span>
              </div>

              <Button type="submit" fullWidth size="lg" icon={<span>🔒</span>}>
                Save Payment Method
              </Button>
              <button type="button" className="payment-cancel"
                onClick={() => { setForm({ cardNumber:'', expiry:'', cvv:'', name:'', walletPhone:'', bankName:'', accountNo:'', accountTitle:'' }); setErrors({}); }}>
                Clear Form
              </button>

              <div className="payment-card-icons">
                <span className="payment-card-icon" title="Visa">💳</span>
                <span className="payment-card-icon" title="Mastercard">🔵</span>
                <span className="payment-card-icon" title="JazzCash">📱</span>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <ConfirmModal
          card={confirmDelete}
          onConfirm={() => deleteCard(confirmDelete.id)}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}