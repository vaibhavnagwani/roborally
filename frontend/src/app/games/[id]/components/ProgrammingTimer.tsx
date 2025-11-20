"use client"

import { useEffect, useState } from "react"
import styles from "./ProgrammingTimer.module.css"

interface ProgrammingTimerProps {
  remainingSeconds: number | null
  isExpired: boolean
}

export default function ProgrammingTimer({ remainingSeconds, isExpired }: ProgrammingTimerProps) {
  const [displaySeconds, setDisplaySeconds] = useState<number | null>(remainingSeconds)

  useEffect(() => {
    setDisplaySeconds(remainingSeconds)
  }, [remainingSeconds])

  if (displaySeconds === null && !isExpired) {
    return null
  }

  const isLowTime = displaySeconds !== null && displaySeconds <= 10
  const isVeryLowTime = displaySeconds !== null && displaySeconds <= 5

  return (
    <div className={`${styles.timerContainer} ${isExpired ? styles.expired : ''} ${isVeryLowTime ? styles.veryLowTime : ''} ${isLowTime ? styles.lowTime : ''}`}>
      <div className={styles.timerLabel}>
        {isExpired ? "Time's up!" : "Programming Timer"}
      </div>
      <div className={styles.timerValue}>
        {isExpired ? "0" : displaySeconds !== null ? displaySeconds : "--"}
      </div>
      <div className={styles.timerUnit}>seconds</div>
    </div>
  )
}

