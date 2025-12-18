"use client"

import { useState } from "react"

interface InviteLinkProps {
  gameId: string
}

/**
 * Authors:
 * Oscar Cronvall, s252241
 */

export default function InviteLink({ gameId }: InviteLinkProps) {
  const [copied, setCopied] = useState(false)

  const inviteUrl = typeof window !== 'undefined' 
    ? `${window.location.origin}/games/${gameId}/invite`
    : `/games/${gameId}/invite`

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy invite link:', err)
      // Fallback: select the text
      const textArea = document.createElement('textarea')
      textArea.value = inviteUrl
      document.body.appendChild(textArea)
      textArea.select()
      try {
        document.execCommand('copy')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (fallbackErr) {
        console.error('Fallback copy failed:', fallbackErr)
      }
      document.body.removeChild(textArea)
    }
  }

  return (
    <div
      style={{
        margin: "2rem 0",
      }}
    >
      <h2 style={{ marginBottom: "var(--space-4)", fontSize: "var(--text-xl)", textAlign: "center" }}>
        Invite Players
      </h2>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-3)",
          alignItems: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "var(--space-2)",
            width: "100%",
            maxWidth: "600px",
            alignItems: "center",
          }}
        >
          <input
            type="text"
            readOnly
            value={inviteUrl}
            className="form-input"
            style={{
              flex: 1,
              fontFamily: "var(--font-family-mono)",
              fontSize: "var(--text-sm)",
              cursor: "text",
            }}
            onClick={(e) => (e.target as HTMLInputElement).select()}
          />
          <button
            className={`btn ${copied ? 'btn-success' : 'btn-primary'}`}
            onClick={handleCopyInvite}
            style={{
              whiteSpace: "nowrap",
            }}
          >
            {copied ? "Copied!" : "Copy Link"}
          </button>
        </div>
        <p
          style={{
            fontSize: "var(--text-sm)",
            color: "var(--color-text-muted)",
            textAlign: "center",
            margin: 0,
          }}
        >
          Share this link with friends to invite them to join the game
        </p>
      </div>
    </div>
  )
}

