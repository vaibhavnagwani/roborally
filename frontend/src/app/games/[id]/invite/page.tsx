"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { isAuthenticated } from "@/app/services/auth"
import { storeReturnUrl, buildUrlWithReturnTo } from "@/app/services/returnUrlService"

export default function InvitePage() {
  const router = useRouter()
  const params = useParams()
  const gameId = params?.id as string

  useEffect(() => {
    if (!gameId) {
      router.replace("/games")
      return
    }

    const inviteUrl = `/games/${gameId}/invite`
    const gameUrl = `/games/${gameId}`

    // Check if user is authenticated
    if (isAuthenticated()) {
      // User is authenticated, store invite intent and redirect to game page
      storeReturnUrl(inviteUrl)
      // Add invite flag to URL
      router.replace(`${gameUrl}?invite=true`)
    } else {
      // User is not authenticated, store return URL and redirect to login
      storeReturnUrl(inviteUrl)
      router.replace(buildUrlWithReturnTo('/login', inviteUrl))
    }
  }, [gameId, router])

  // Show loading state while redirecting
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "var(--text-xl)",
      }}
    >
      Loading...
    </div>
  )
}

