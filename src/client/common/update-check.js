import fetch from './fetch-from-server'
import dayjs from 'dayjs'
import normalizeReleaseTag from './normalize-release-tag'
import { packInfo } from './constants'

export async function getLatestReleaseInfo () {
  const repository = new URL(packInfo.homepage).pathname.replace(/\/$/, '')
  try {
    const release = await fetch({
      action: 'fetch',
      options: {
        url: 'https://api.github.com/repos' + repository + '/releases/latest',
        headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'birdShell' },
        timeout: 15000
      },
      proxy: window.store.getProxySetting()
    }, { silent: true })
    const tag = normalizeReleaseTag(release?.tag_name)
    if (!tag) return
    const expectedUrl = packInfo.releases + '/download/' + tag + '/birdShell-' + tag.slice(1) + '-win-x64-portable.zip'
    const asset = Array.isArray(release.assets) && release.assets.find(asset => asset.browser_download_url === expectedUrl)
    if (!asset) return
    return {
      tag,
      body: release.body || '',
      date: release.published_at ? dayjs(release.published_at).format('YYYY-MM-DD') : '',
      browserDownloadUrl: asset.browser_download_url
    }
  } catch {
    // Release checks run at startup as well as on request.
  }
}
