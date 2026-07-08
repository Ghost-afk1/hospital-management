import React from 'react';

function Modal({ title, children, onClose, onSubmit, submitText = 'Confirm' }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(10, 14, 26, 0.8)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999
    }}>
      <div className="glass card" style={{ width: '100%', maxWidth: '400px' }}>
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--color-vital)' }}>{title}</h3>
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
          {children}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="button" className="btn" style={{ backgroundColor: 'transparent', border: '1px solid var(--color-line)', color: 'var(--color-paper)' }} onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn">{submitText}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Modal;
