import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const channelIndex = args.indexOf('--channel');
const requested = channelIndex < 0 ? 'current' : args[channelIndex + 1];
const apply = args.includes('--apply');
if (!['current', 'stable', 'nightly'].includes(requested)) {
  throw new Error('Use --channel stable, nightly or current');
}

const read = path => readFile(join(root, path), 'utf8');
const write = (path, data) => writeFile(join(root, path), data, 'utf8');
const state = JSON.parse(await read('channel.json'));
const channel = requested === 'current' ? state.channel : requested;
const pattern = channel === 'stable'
  ? /^v(\d+)\.(\d+)\.(\d+)$/
  : /^(\d{4})\.(\d{2})\.(\d{2})\.(\d{4})-nightly$/;
const key = tag => {
  const match = pattern.exec(tag);
  return match ? match.slice(1).map(Number) : [];
};
const compare = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) - (b[i] ?? 0);
  }
  return 0;
};

let url = 'https://hub.docker.com/v2/repositories/viren070/aiostreams/tags'
  + '?page_size=100&name=' + (channel === 'stable' ? 'v' : 'nightly');
const tags = [];
for (let page = 0; url && page < 5; page++) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Docker Hub returned HTTP ' + response.status);
  const data = await response.json();
  tags.push(...data.results.map(item => item.name).filter(tag => pattern.test(tag)));
  url = data.next;
}
if (!tags.length) throw new Error('No matching image tags found');
tags.sort((a, b) => compare(key(b), key(a)));
const tag = tags[0];
if (channel === state.channel && compare(key(tag), key(state.tag)) <= 0) {
  console.log('Already up to date:', state.tag);
  process.exit(0);
}
const config = await read('aiostreams/config.yaml');
const versionMatch = /^version: "(\d+)\.(\d+)\.(\d+)"$/m.exec(config);
if (!versionMatch) throw new Error('Expected a three-part add-on version');
const version = [versionMatch[1], versionMatch[2], Number(versionMatch[3]) + 1].join('.');
const docker = await read('aiostreams/Dockerfile');
const image = /FROM ghcr\.io\/viren070\/aiostreams:[^\s]+/;
if (!image.test(docker)) throw new Error('Image reference missing');
const changelog = await read('aiostreams/CHANGELOG.md');
if (!changelog.startsWith('# Changelog')) throw new Error('Invalid changelog');
const rootChangelog = await read('CHANGELOG.md');
if (!rootChangelog.startsWith('# Changelog')) throw new Error('Invalid root changelog');
const readme = await read('README.md');
const statusBlock = /<!-- release-status:start -->[\s\S]*?<!-- release-status:end -->/;
if (!statusBlock.test(readme)) throw new Error('Release status block missing');
console.log(version + ': ' + state.channel + ' ' + state.tag + ' -> ' + channel + ' ' + tag);
if (!apply) process.exit(0);
const change = channel === state.channel
  ? 'Update ' + channel + ': AIOStreams ' + state.tag + ' → ' + tag + '.'
  : 'Wechsel von ' + state.channel + ' (' + state.tag + ') zu ' + channel + ' (' + tag + ').';
const entry = '# Changelog\n\n## ' + version + '\n\n- ' + change + '\n\n';
const status = '<!-- release-status:start -->\n'
  + '| Komponente | Version |\n| --- | --- |\n'
  + '| Kanal | ' + (channel === 'stable' ? 'Stable' : 'Nightly') + ' |\n'
  + '| AIOStreams | `' + tag + '` |\n'
  + '| HAOS-Add-on | `' + version + '` |\n'
  + '<!-- release-status:end -->';
await write('aiostreams/Dockerfile', docker.replace(image, 'FROM ghcr.io/viren070/aiostreams:' + tag));
await write('aiostreams/config.yaml', config.replace(versionMatch[0], 'version: "' + version + '"'));
await write('aiostreams/CHANGELOG.md', changelog.replace(/^# Changelog\s*/, entry));
await write('CHANGELOG.md', rootChangelog.replace(/^# Changelog\s*/, entry));
await write('README.md', readme.replace(statusBlock, status));
await write('channel.json', JSON.stringify({ channel, tag }, null, 2) + '\n');
