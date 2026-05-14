// © Christina Ortiz. All rights reserved.
import { useState } from 'react';
import './StarRating.css';

export function StarDisplay({ rating, count, color }) {
  const full  = Math.floor(rating);
  const half  = rating - full >= 0.5;
  return (
    <span className="star-display">
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className="star"
          style={{ color: n <= full ? (color || '#c4a030') : n === full + 1 && half ? (color || '#c4a030') : '#444' }}
        >
          {n <= full ? '★' : n === full + 1 && half ? '⯨' : '☆'}
        </span>
      ))}
      <span className="star-label">{rating.toFixed(1)} ({count})</span>
    </span>
  );
}

export function StarInput({ value, onChange, color }) {
  const [hover, setHover] = useState(0);
  return (
    <span className="star-input">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          className="star-btn"
          style={{ color: n <= (hover || value) ? (color || '#c4a030') : '#555' }}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
          aria-label={`Rate ${n} star${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
    </span>
  );
}
