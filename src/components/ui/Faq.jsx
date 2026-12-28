import { useId, useState } from 'react'

/* Questions that open and close. The height animates through a grid row
 * (0fr to 1fr), so it is smooth in both directions without measuring
 * anything. A closed answer is `inert`: it cannot be tabbed into or read out
 * while it is hidden. Each question opens on its own, so opening one never
 * pulls the page from under another. */
function Item({ q, a }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className={`faq-item ${open ? 'is-open' : ''}`}>
      <h3 className="faq-h">
        <button
          type="button"
          className="faq-q"
          id={`${id}q`}
          aria-expanded={open}
          aria-controls={`${id}a`}
          onClick={() => setOpen((v) => !v)}
        >
          <span>{q}</span>
          <span className="faq-ic" aria-hidden="true" />
        </button>
      </h3>
      <div
        className="faq-a"
        id={`${id}a`}
        role="region"
        aria-labelledby={`${id}q`}
        ref={(el) => { if (el) el.inert = !open }}
      >
        <div className="faq-clip">
          <p>{a}</p>
        </div>
      </div>
    </div>
  )
}

export default function Faq({ items }) {
  return (
    <div className="faq">
      {items.map((item) => <Item key={item.q} {...item} />)}
    </div>
  )
}
