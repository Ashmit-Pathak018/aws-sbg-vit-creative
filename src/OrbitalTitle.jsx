import React, { useId } from 'react'

export default function OrbitalTitle({ active }) {
  const id = useId()
  const upper = id + '-upper'
  const lower = id + '-lower'

  return (
    <h1 className="orbital-title" aria-label="AWS Student Builder Group, Vellore Institute of Technology, Vellore">
      <svg viewBox="0 0 600 600" aria-hidden="true" focusable="false">
        <defs>
          <path id={upper} d="M54 300a246 246 0 0 1 492 0" />
          <path id={lower} d="M30 300a270 270 0 0 0 540 0" />
        </defs>
        <g className="orbital-type" style={{ animationPlayState: active ? 'running' : 'paused' }}>
          <text className="orbital-club">
            <textPath href={'#' + upper} startOffset="50%" textAnchor="middle" textLength="720" lengthAdjust="spacing">
              AWS STUDENT BUILDER GROUP
            </textPath>
          </text>
          <text className="orbital-campus">
            <textPath href={'#' + lower} startOffset="50%" textAnchor="middle" textLength="783" lengthAdjust="spacing">
              VELLORE INSTITUTE OF TECHNOLOGY · VELLORE
            </textPath>
          </text>
          <path fill="#ffa12d" d="m40 294 6 6-6 6-6-6z m520 0 6 6-6 6-6-6z" />
        </g>
      </svg>
    </h1>
  )
}
