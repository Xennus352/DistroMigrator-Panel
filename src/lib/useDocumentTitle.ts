import { useEffect } from 'react'

/**
 * Every page keeps the bare product name as the tab title. The route is still
 * announced in the page heading and URL; the title is the brand, as requested.
 */
export function useDocumentTitle(_title?: string) {
  useEffect(() => {
    document.title = 'DistroMigrator'
  }, [_title])
}
