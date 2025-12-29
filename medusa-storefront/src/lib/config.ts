import { getLocaleHeader } from "@lib/util/get-locale-header"
import Medusa, { FetchArgs, FetchInput } from "@medusajs/js-sdk"

// Defaults to standard port for Medusa server
let MEDUSA_BACKEND_URL = "http://localhost:9000"

if (process.env.MEDUSA_BACKEND_URL) {
  MEDUSA_BACKEND_URL = process.env.MEDUSA_BACKEND_URL
}

export const sdk = new Medusa({
  baseUrl: MEDUSA_BACKEND_URL,
  debug: process.env.NODE_ENV === "development",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})

const originalFetch = sdk.client.fetch.bind(sdk.client)

sdk.client.fetch = async <T>(
  input: FetchInput,
  init?: FetchArgs
): Promise<T> => {
const headers = { ...(init?.headers ?? {}) }

let localeHeader: Record<string, string> = {}
try {
  const lh = await getLocaleHeader()

  // ✅ Only set when it's a real string
  if (typeof (lh as any)["x-medusa-locale"] === "string") {
    localeHeader = lh as Record<string, string>

    // only set if not already set
    if (!headers["x-medusa-locale"]) {
      headers["x-medusa-locale"] = localeHeader["x-medusa-locale"]
    }
  }
} catch {}

init = {
  ...init,
  headers: {
    ...headers,        // ✅ existing headers first
    ...localeHeader,   // ✅ locale only if valid
  },
}

return originalFetch(input, init)
}
