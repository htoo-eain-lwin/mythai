const storageKey = 'mythai-reloaded'
/** The built file's name, which is different in every version of the site. */
const version = import.meta.url

/** Gets the newest version of the site. Does so once per version, so that a file that is really missing cannot keep the page reloading. */
export const reloadForUpdate = () => {
  try {
    if (sessionStorage.getItem(storageKey) === version) return
    sessionStorage.setItem(storageKey, version)
  } catch {
    return
  }
  window.location.reload()
}
