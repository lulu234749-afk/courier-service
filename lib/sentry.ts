// Sentry Error Monitoring Configuration
// Uncomment and configure when ready to use Sentry

/*
import * as Sentry from "@sentry/nextjs"

export function initSentry() {
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 1.0,
      debug: false,
      replaysOnErrorSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
      integrations: [
        new Sentry.Replay({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
    })
  }
}

export function captureException(error: Error, context?: Record<string, unknown>) {
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    Sentry.captureException(error, { extra: context })
  } else {
    console.error("Error:", error, context)
  }
}

export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  if (process.env.NEXT_PUBLIC_SENTRY_DSN) {
    Sentry.captureMessage(message, level)
  } else {
    console.log(`[${level.toUpperCase()}]`, message)
  }
}
*/

// Simple error logging for now
export function captureException(error: Error, context?: Record<string, unknown>) {
  // Note: in production replace this with Sentry or other remote error tracking.
  // Using Record<string, unknown> keeps the context flexible without using `any`.
  console.error("Error:", error, context)
}

export function captureMessage(message: string, level: "info" | "warning" | "error" = "info") {
  console.log(`[${level.toUpperCase()}]`, message)
}
