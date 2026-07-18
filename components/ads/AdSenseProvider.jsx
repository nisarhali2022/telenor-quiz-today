'use client'

import { createContext, useContext } from 'react'

const AdSenseContext = createContext({ enabled: false, publisherId: null })

export function useAdSenseSettings() {
  return useContext(AdSenseContext)
}

export default function AdSenseProvider({ settings, children }) {
  const value = {
    enabled: settings?.enabled === true,
    publisherId: settings?.publisherId || null,
  }

  return <AdSenseContext.Provider value={value}>{children}</AdSenseContext.Provider>
}
