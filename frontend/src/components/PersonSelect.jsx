import React, { useState, useEffect, useRef } from 'react';

function PersonSelect({ role, value, onChange, placeholder = 'Search...' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedName, setSelectedName] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    // If value changes from outside (or initial mount), fetch name if needed
    if (!value) {
      setSearchTerm('');
      setSelectedName('');
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [wrapperRef]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      // Always fetch, even if searchTerm is empty (to show default 10 users)
      fetchUsers(searchTerm);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, role]);

  const fetchUsers = async (search) => {
    try {
      const res = await fetch(`http://localhost:5000/api/users?role=${role}&search=${search}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setResults(data);
        // Only auto-open if we are actively searching (search term doesn't match the confirmed selected name)
        if (search !== selectedName && search !== '') {
          setIsOpen(true);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelect = (user) => {
    setSelectedName(user.name);
    setSearchTerm(user.name);
    onChange(user._id);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <input
        type="text"
        className="form-control"
        placeholder={placeholder}
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setSelectedName(''); // Clear selected name so auto-open works again
          onChange(''); // Clear ID when typing
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        style={{ paddingRight: '2.5rem' }}
      />
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'absolute',
          right: '10px',
          top: '50%',
          transform: 'translateY(-50%)',
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '5px',
          color: 'var(--color-paper)'
        }}
      >
        <svg 
          width="16" height="16" viewBox="0 0 24 24" fill="none" 
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s ease' }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </button>

      {isOpen && (
        <ul style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          background: 'var(--color-surface)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid var(--color-line)',
          borderRadius: '12px',
          listStyle: 'none',
          padding: '0.5rem 0',
          margin: '0.25rem 0 0 0',
          zIndex: 1000,
          boxShadow: 'var(--glass-shadow)',
          maxHeight: '200px',
          overflowY: 'auto'
        }}>
          {results.length === 0 ? (
            <li style={{ padding: '0.5rem 1rem', color: 'rgba(231, 236, 245, 0.5)', textAlign: 'center' }}>
              No {role}s found
            </li>
          ) : (
            results.map((user) => (
              <li
                key={user._id}
                onClick={() => handleSelect(user)}
                style={{
                  padding: '0.5rem 1rem',
                  cursor: 'pointer',
                  color: 'var(--color-paper)',
                  borderBottom: '1px solid var(--color-line)',
                  display: 'flex',
                  justifyContent: 'space-between'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <span>{user.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'rgba(231, 236, 245, 0.7)' }}>
                  {user.designation || user.role} {user.department ? `(${user.department})` : ''}
                </span>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}

export default PersonSelect;
