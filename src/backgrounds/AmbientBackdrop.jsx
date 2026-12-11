import { useEffect, useRef, useState } from 'react'
import grain from './grain.svg?inline'
import './AmbientBackdrop.css'

export default function AmbientBackdrop({ paused }) {
  const layer = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.intersectionRatio > 0), { threshold: 0.01 })
    observer.observe(layer.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={layer} className="ambient-backdrop" aria-hidden="true"
      style={{ '--ambient-play': visible && !paused ? 'running' : 'paused' }}>
      <div className="ambient-grain" style={{ backgroundImage: `url("${grain}")` }} />
    </div>
  )
}
