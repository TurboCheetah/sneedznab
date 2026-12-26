import { expect, test } from 'bun:test'
import { rssBuilder } from '../src/utils/rss'

test('the image copies only runtime inputs and excludes local environment files', async () => {
  const dockerfile = await Bun.file('Dockerfile').text()
  expect(dockerfile.match(/^COPY .+$/gim)).toEqual([
    'COPY package.json bun.lockb ./',
    'COPY tsconfig.json ./',
    'COPY src ./src'
  ])
  const ignored = (await Bun.file('.dockerignore').text()).split(/\r?\n/)
  expect(ignored).toContain('**/.env')
  expect(ignored).toContain('**/.env.*')
})

test('Compose leaves the indexer on the Docker network', async () => {
  const compose = await Bun.file('docker-compose.yml').text()
  expect(compose).not.toMatch(/^\s*ports\s*:/m)
})

for (const type of ['usenet', 'torrent']) {
  test(`${type} release URLs are escaped once in text and attributes`, () => {
    const base = type === 'torrent' ? 'magnet:?xt=urn:btih:abc' : 'https://example.test/?id=1'
    const release = {
      type, title: 'Example', timestamp: '2025-01-01', size: 10, files: 1,
      grabs: 0, seeders: 1, leechers: 0, infohash: 'abc',
      link: 'https://example.test/?id=1&torrentid=2',
      url: base + '&tr="a<b>"'
    }
    const xml = type === 'torrent' ? rssBuilder([], [release]) : rssBuilder([release], [])
    const link = 'https://example.test/?id=1&amp;torrentid=2'
    const url = base + '&amp;tr=&quot;a&lt;b&gt;&quot;'
    expect(xml).toContain(`<guid>${link}</guid>`)
    expect(xml).toContain(`<comments>${link}</comments>`)
    expect(xml).toContain(`<link>${url}</link>`)
    expect(xml).toContain(`<enclosure url="${url}"`)
  })
}
