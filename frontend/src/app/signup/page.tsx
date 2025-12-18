import { Metadata } from 'next'
import { Suspense } from 'react'
import SignUpForm from './components/SignUpForm'
import styles from './page.module.css'

/**
 * Authors:
 * Oscar Cronvall, s252241
 * Simon
 */

export const metadata: Metadata = {
  title: 'Sign Up - RoboRally',
  description: 'Create a new account to start playing RoboRally',
}

export default function SignUpPage() {
  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <div className={styles.header}>
          <h1 className={styles.title}>Create Account</h1>
          <p className={styles.subtitle}>
            Join RoboRally and start programming your robot to victory!
          </p>
        </div>
        
        <div className={styles.formContainer}>
          <Suspense fallback={<div>Loading...</div>}>
            <SignUpForm />
          </Suspense>
        </div>

        <div className={styles.footer}>
          <p className={styles.footerText}>
          </p>
        </div>
      </div>
    </div>
  )
}