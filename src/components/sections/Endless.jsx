import { useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Arrow, Icon, Img, Reveal, SmartLink } from '../ui'
import { PLANS, ENDLESS_IMG, describe } from '../../data'

export default function Endless() {
  const n = PLANS.length
  const [active, setActive] = useState(0)
  const cardRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'end start'] })
  const bgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])

  const go = (dir) => setActive((a) => (a + dir + n) % n)

  /* Swiping. `drag` is how far the row has been pulled, in cards, so the
     cards follow the finger and scale as they cross the centre; letting go
     past a fifth of a card, or flicking, moves on by one. Vertical movement
     never reaches this: the stage is `touch-action: pan-y`, so the browser
     takes it for scrolling and cancels the pointer. */
  const [drag, setDrag] = useState(null)
  const swipe = useRef(null)
  const swiped = useRef(false)

  const onPointerDown = (e) => {
    swiped.current = false
    if (e.pointerType === 'mouse') return
    const step = parseFloat(getComputedStyle(e.currentTarget.querySelector('.pcard')).width) * 0.74
    swipe.current = { x: e.clientX, t: e.timeStamp, step }
  }
  const onPointerMove = (e) => {
    const s = swipe.current
    if (!s) return
    const dx = e.clientX - s.x
    if (!swiped.current && Math.abs(dx) < 8) return
    swiped.current = true
    setDrag(Math.max(-1, Math.min(1, dx / s.step)))
  }
  const onPointerEnd = (e) => {
    const s = swipe.current
    swipe.current = null
    if (!s || !swiped.current) return
    const dx = e.clientX - s.x
    const speed = Math.abs(dx) / Math.max(1, e.timeStamp - s.t)
    if (e.type === 'pointerup' && (Math.abs(dx) > s.step * 0.2 || speed > 0.4)) go(dx < 0 ? 1 : -1)
    setDrag(null)
  }

  // signed shortest distance from the active card (wraps → infinite)
  const offset = (i) => {
    let d = i - active
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    return d
  }

  return (
    <section className="section endless" id="endless">
      <div className="shell">
        <div className="endless-card" ref={cardRef}>
          <motion.img className="endless-bg" src={ENDLESS_IMG} alt={describe(ENDLESS_IMG)} style={{ y: bgY }} />
          <div className="endless-scrim" />
          <Reveal className="endless-copy">
            <span className="micro micro-dark">
              <Icon.star className="deco-star deco-star-light" /> Custom plans
            </span>
            <h2 className="h-lg">
              Endless ways <br /> <span className="ghost-light">to move.</span>
            </h2>
            <p>
              Explore countless training options for strength, court sport,
              recovery — or maintaining your best shape.
            </p>
          </Reveal>
        </div>

        {/* moving carousel of all custom plans */}
        <div className="plans">
          <div className="plans-head">
            <div>
              <span className="micro micro-plain"><Icon.star className="deco-star" /> All programmes</span>
              <h3 className="plans-title">Training programmes we offer.</h3>
            </div>
            <div className="plans-nav">
              <button className="arr-btn" onClick={() => go(-1)} aria-label="Previous">
                <Arrow dir="left" />
              </button>
              <button className="arr-btn" onClick={() => go(1)} aria-label="Next">
                <Arrow />
              </button>
            </div>
          </div>

          <div
            className={`plans-stage ${drag !== null ? 'is-dragging' : ''}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
          >
            {PLANS.map((p, i) => {
              const pos = offset(i) + (drag ?? 0)
              const abs = Math.abs(pos)
              const visible = abs <= 2
              const center = offset(i) === 0
              // how far past the first neighbour, 0 to 1
              const outer = Math.min(1, Math.max(0, abs - 1))
              // pull the outermost (3rd-layer) cards 40px toward centre
              const pull = outer * (pos > 0 ? -40 : 40)
              // lift the centre card, push the back cards down for depth
              const yOff = abs < 1 ? -40 * (1 - abs) : outer * 20
              const style = {
                transform: `translate(calc(-50% + ${pos} * var(--step) + ${pull}px), ${yOff}px) scale(${1 - abs * 0.12})`,
                opacity: visible ? 1 : 0,
                '--veil': abs < 1 ? abs * 0.45 : 0.45 + outer * 0.25,
                zIndex: 10 - Math.round(abs),
                pointerEvents: visible ? 'auto' : 'none',
              }

              const inner = (
                <>
                  <div className="pcard-img">
                    <Img src={p.img} alt={describe(p.img)} sizes="(max-width: 700px) 80vw, 340px" />
                    <span className="pcard-tag">{p.tag}</span>
                    <Arrow className="pcard-go" />
                  </div>
                  <div className="pcard-body">
                    <strong>{p.title}</strong>
                    <span className="pcard-meta">{p.meta}</span>
                    <p className="pcard-desc">{p.desc}</p>
                    <span className="pcard-link">
                      View plan <Arrow />
                    </span>
                  </div>
                </>
              )

              /* Every card is the same element type, always an anchor with a
                 real href. Rendering the centre card as <a> and the rest as
                 <button> made React tear down and rebuild the DOM node each
                 time the centre moved, so the card appeared at its new place
                 instead of sliding to it: the CSS transition had no previous
                 value to animate from. That was the stutter.

                 The href also keeps the cards crawlable. A card that is not
                 centred brings itself to the centre rather than navigating. */
              return (
                <SmartLink
                  key={p.title}
                  className={`pcard ${abs < 0.5 ? 'is-active' : ''}`}
                  href={p.href}
                  style={style}
                  tabIndex={visible ? 0 : -1}
                  draggable={false}
                  onClick={(e) => {
                    // the click a browser may send after a swipe is not a tap
                    if (swiped.current) {
                      swiped.current = false
                      e.preventDefault()
                      return
                    }
                    if (center) return
                    e.preventDefault()
                    setActive(i)
                  }}
                >
                  {inner}
                </SmartLink>
              )
            })}
          </div>

          <div className="plans-dots">
            {PLANS.map((_, i) => (
              <button
                key={i}
                className={`plans-dot ${i === active ? 'on' : ''}`}
                onClick={() => setActive(i)}
                aria-label={`Go to ${i + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
