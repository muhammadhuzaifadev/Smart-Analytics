import './Button.css';

export default function Button({ children, variant = 'primary', size = 'md', fullWidth, icon, onClick, type = 'button', disabled, loading }) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${fullWidth ? 'btn-full' : ''} ${loading ? 'btn-loading' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {icon && <span className="btn-icon">{icon}</span>}
      {loading ? <span className="btn-spinner" /> : children}
    </button>
  );
}
