import { makeQr } from './qr.js';

const utf8 = new TextEncoder();
const b64 = bytes => btoa(Array.from(bytes, n => String.fromCharCode(n)).join(''));
const namespace = 'taomini-yuyin';
const ready = window.__TAURITAVERN__?.ready ?? window.__TAURITAVERN_MAIN_READY__;
const snapshots = new Map();
let loginFlow, cooldown = 0;

// Session stays in the local WebView, outside the exportable extension settings.
async function session(value) {
  const db = await new Promise((resolve, reject) => {
    const req = indexedDB.open(namespace, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('session');
    req.onerror = () => reject(new Error('无法打开本机登录存储'));
    req.onsuccess = () => resolve(req.result);
  });
  try {
    return await new Promise((resolve, reject) => {
      const tx = db.transaction('session', value === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore('session');
      const op = value === undefined ? store.get('netease') : value ? store.put(value,'netease') : store.delete('netease');
      tx.oncomplete = () => resolve(op.result);
      tx.onabort = () => reject(new Error('本机登录存储不可用'));
    });
  } finally { db.close(); }
}

async function preferences(patch, fill) {
  const store = window.__TAURITAVERN__?.api?.extension?.store;
  if (!store) throw new Error('请更新 TauriTavern 以使用扩展存储');
  const key = { namespace, key: 'settings' };
  const saved = await store.tryGetJson(key);
  const old = saved.found ? saved.value : null;
  if (!patch) return { settings: old };
  const settings = fill ? { ...patch, ...old } : { ...old, ...patch };
  await store.setJson({ ...key, value: settings });
  return { settings };
}

let hostVersion;
async function networkError(reason, url) {
  if (!hostVersion) {
    try { hostVersion = await window.__TAURI__.app.getVersion(); } catch {}
  }
  const version = hostVersion ? '（酒馆 ' + hostVersion + '）' : '';
  const host = new URL(url).hostname;
  // Never display raw IPC errors: they may contain signed URLs or headers.
  const detail = String(reason?.message || reason?.BadRequest || reason?.Cancelled || reason);
  const code = reason?.UpstreamFailure?.code;
  const messages = {
    'network.timeout': '连接超时',
    'network.connect_failed': '无法连接',
    'network.proxy_failed': '酒馆配置的代理连接失败',
    'network.dns_failed': '域名解析失败',
    'network.tls_failed': '无法建立 HTTPS 连接',
    'network.body_interrupted': '下载中断',
    'network.redirect_rejected': '酒馆拒绝了重定向',
    'network.request_failed': '请求未送达'
  };
  if (messages[code]) return new Error(host + ' · ' + messages[code] + version);
  if (/cancelled|canceled/i.test(detail) || reason?.Forbidden || reason?.Unauthorized)
    return new Error('未授权访问 ' + host + '，请重新点击并确认域名后授权');
  if (/command.*not found|unknown command/i.test(detail) || /^(?:[01]\.|2\.[0-4]\.)/.test(hostVersion))
    return new Error('请先把 TauriTavern 本体更新到 2.5.0 或更高版本' + version);
  const kind = reason?.BadRequest ? '请求格式不兼容' : /not allowed/i.test(detail) ? '酒馆未开放网络接口' : '酒馆网络接口调用失败';
  return new Error(host + ' · ' + kind + version);
}

// Native TauriTavern CORS transport. The host still handles endpoint approval.
async function request(url, headers, form, signal, maxBytes = (form ? 20 : 96) * 1024 * 1024) {
  const invoke = window.__TAURI__?.core?.invoke;
  if (!invoke) throw new Error('需要 TauriTavern 原生应用');
  const metadata = { url, method: form ? 'POST' : 'GET', headers: Object.entries(headers), locale: 'zh-CN' };
  const options = { headers: { 'cors-proxy-request': encodeURIComponent(JSON.stringify(metadata)) } };
  const bytes = utf8.encode(form || '');
  const mobile = ['android','ios'].includes(window.__TAURITAVERN_HOST__?.platform)
    || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const send = encoded => invoke('send_cors_proxy_request',
    encoded ? { data:b64(bytes) } : bytes,
    encoded ? { headers:{ ...options.headers, 'chunk-encoding':'base64' } } : options);
  signal?.throwIfAborted?.();
  let reply;
  try {
    reply = await send(mobile);
  } catch (reason) {
    // Retry only if the host rejected the body before any network request.
    if (!/chunk body|chunk encoding/i.test(reason?.BadRequest || '')) throw await networkError(reason,url);
    signal?.throwIfAborted?.();
    try { reply = await send(!mobile); }
    catch (error) { throw await networkError(error,url); }
  }
  const parts = [];
  let size = 0;
  try {
    if (reply.status !== 200 && reply.status !== 206) throw new Error('网易云返回 HTTP ' + reply.status);
    while (reply.rid != null) {
      signal?.throwIfAborted?.();
      const bytes = new Uint8Array(await invoke('read_bytes', { rid: reply.rid }).catch(async e => { throw await networkError(e,url); }));
      if (!bytes.length) break;
      size += bytes.length;
      if (size > maxBytes) throw new Error(maxBytes === 2*1024*1024 ? '验证图片超过加载上限' : '文件较大，请降低音质后重试');
      parts.push(bytes);
    }
    return { blob: new Blob(parts), headers: reply.headers };
  } finally {
    if (reply.rid != null) await invoke('plugin:resources|close', { rid: reply.rid }).catch(() => {});
  }
}

async function encrypt(text, secret) {
  const key = await crypto.subtle.importKey('raw', utf8.encode(secret), 'AES-CBC', false, ['encrypt']);
  return b64(new Uint8Array(await crypto.subtle.encrypt({ name:'AES-CBC', iv:utf8.encode('0102030405060708') }, key, utf8.encode(text))));
}

// NetEase web player form, using the same public key as the Termux edition.
async function formFor(data) {
  const secret = Array.from(crypto.getRandomValues(new Uint8Array(8)), n => n.toString(16).padStart(2,'0')).join('');
  const modulus = 0xe0b509f6259df8642dbc35662901477df22677ec152b5ff68ace615bb7b725152b3ab17a876aea8a5aa76d2e417629ec4ee341f56135fccf695280104e0312ecbda92557c93870114af6c9d05c4f7f0c3685b7a46bee255932575cce10b424d813cfe4875d3e82047b97ddef52741d546b8e289dc6935b3ece0462db0a22b8e7n;
  const base = Array.from(utf8.encode(secret)).reduceRight((n,v) => n * 256n + BigInt(v), 0n);
  let k = base;
  for (let i=0;i<16;i++) k = k*k % modulus;
  const encSecKey = (k*base % modulus).toString(16).padStart(256,'0');
  const params = await encrypt(await encrypt(JSON.stringify(data), '0CoJUm6Qyw8W8jud'), secret);
  return new URLSearchParams({ params, encSecKey }).toString();
}

async function web(endpoint, data, auth, qr = false, chain = null) {
  const csrf_token = auth?.__csrf || '';
  const headers = { 'Content-Type':'application/x-www-form-urlencoded', Referer:'https://music.163.com/', Origin:'https://music.163.com' };
  if (qr) {
    headers['x-os'] = 'web';
    headers['User-Agent'] = navigator.userAgent;
    if (chain) {
      headers['X-loginMethod'] = 'QrCode';
      headers['x-login-chain-id'] = chain;
    }
  }
  if (auth) headers.Cookie = Object.entries(auth).map(([k,v]) => k+'='+v).join('; ');
  const url = 'https://music.163.com/weapi/' + endpoint + '?csrf_token=' + encodeURIComponent(csrf_token);
  const res = await request(url, headers, await formFor({ ...data, csrf_token }));
  const result = JSON.parse(await res.blob.text());
  if (qr) return { result, headers: res.headers };
  if (result.code === -460) cooldown = Date.now() + 60000;
  if (Number(result.code) !== 200) throw new Error(result.message || result.msg || '网易云请求失败（' + result.code + '）');
  return result;
}
function track(s) {
  if (!s?.id) return null;
  const a = s.ar ?? s.artists ?? [];
  return { id: String(s.id), name: String(s.name || ''), artist: a.map(x => x.name).join(' / '), album: s.al?.name ?? s.album?.name ?? '', cover: s.al?.picUrl ?? s.album?.picUrl ?? '', duration: Number(s.dt ?? s.duration ?? 0), fee: Number(s.fee ?? 0) };
}
function tracks(list) { return (Array.isArray(list) ? list : []).map(track).filter(Boolean); }
function playlist(p) { return { id: String(p.id), name: String(p.name || ''), cover: p.coverImgUrl || '', count: Number(p.trackCount || 0) }; }

let user;
async function account(auth) {
  const data = await web('w/nuser/account/get', {}, auth);
  const p = data.profile;
  if (!p?.userId) throw new Error('网易云登录已失效，请重新扫码');
  user = { id: String(p.userId), name:p.nickname, avatar:p.avatarUrl };
  return user;
}

async function page(auth, { id, offset=0, limit=100, refresh }) {
  const key = auth.MUSIC_U + ':' + id;
  let snap = snapshots.get(key);
  if (refresh || !snap) {
    const { playlist: p } = await web('v6/playlist/detail', { id, n:100000, s:0 }, auth);
    const ids = (p.trackIds?.length ? p.trackIds : p.tracks).map(t => String(t.id));
    snap = { ids, songs:new Map(tracks(p.tracks).map(t => [t.id,t])) };
    if (snapshots.size >= 12) snapshots.delete(snapshots.keys().next().value);
    snapshots.set(key,snap);
  }
  const ids = snap.ids.slice(offset, offset+limit);
  const missing = ids.filter(mid => !snap.songs.has(mid));
  if (missing.length) {
    const { songs } = await web('v3/song/detail', { c:JSON.stringify(missing.map(id => ({ id:Number(id) }))) }, auth);
    for (const song of tracks(songs)) snap.songs.set(song.id,song);
  }
  return { tracks:ids.map(id => snap.songs.get(id)).filter(Boolean), nextOffset:offset+ids.length, total:snap.ids.length, more:offset+ids.length<snap.ids.length };
}

function mediaURL(value) {
  const url = new URL(value);
  if (!url.hostname.endsWith('.music.126.net') || !/^https?:$/.test(url.protocol) || url.port || url.username || url.password) throw new Error('不支持的音频地址');
  if (url.hostname === 'm704.music.126.net') url.hostname = 'm701.music.126.net';
  if (url.hostname === 'm804.music.126.net') url.hostname = 'm801.music.126.net';
  url.protocol = 'https:';
  return url.href;
}

export async function bufferAudio(url, signal) {
  const {blob,headers} = await request(mediaURL(url), {Referer:'https://music.163.com/'}, null, signal);
  const type = headers.find(([name]) => name.toLowerCase()==='content-type')?.[1] || '';
  if (!blob.size || /text|json|html/i.test(type)) throw new Error('网易云未返回音频');
  return blob.slice(0,blob.size,type.startsWith('audio/') ? type : '');
}

// Only carry NetEase session fields between QR creation and confirmation.
function qrCookies(headers, target) {
  for (const [name, value] of headers) {
    if (name.toLowerCase() !== 'set-cookie') continue;
    for (const [,key,v] of value.matchAll(/(?:^|,\s*)(MUSIC_U|__csrf|NMTID|sDeviceId|_ntes_nuid|_ntes_nnid|WNMCID|JSESSIONID-WYYY|WEVNSM)=([^;,\s]*)/g)) {
      if (v) target[key] = v;
      else delete target[key];
    }
  }
}

async function checkLogin(flow, input) {
  const payload = {key:flow.key,type:1};
  if (flow.challenge) {
    if (!input.proof) return {code:8821};
    payload.secureCaptcha = input.proof;
    if (input.token) payload.ydDeviceToken = input.token;
  }
  const {result,headers} = await web('login/qrcode/client/login',payload,flow.cookies,true,flow.chain);
  if (flow !== loginFlow) return {code:800};
  qrCookies(headers,flow.cookies);
  const outer = Number(result.code);
  const code = outer === 200 || !Number.isFinite(outer) ? Number(result.data?.code ?? outer) : outer;
  flow.challenge = code === 8821;
  if (flow.challenge) return {code};
  if (code === 8830) {
    loginFlow = null;
    throw new Error('网易云要求进一步验证（8830），请先在网易云 App 查看账号安全提示');
  }
  if (code === 803 || (code === 200 && flow.cookies.MUSIC_U)) {
    if (!flow.cookies.MUSIC_U) throw new Error('已确认，但未收到网易云登录凭证，请重新获取二维码');
    await session(flow.cookies);
    snapshots.clear();
    user = loginFlow = null;
    return {code:803};
  }
  if (code === 800) loginFlow = null;
  if (![800,801,802].includes(code)) {
    loginFlow = null;
    throw new Error('网易云未返回有效扫码状态（' + (Number.isFinite(code) ? code : '未知') + '）');
  }
  return {code};
}

export async function api(path, input = {}) {
  await ready;
  if (path === 'settings' || path === 'settings/save') return preferences(input.patch, input.fillMissing || input.migrate);
  if (path === 'logout') {
    loginFlow = user = null;
    snapshots.clear();
    await session(null);
    return {};
  }
  if (path === 'qr/start') {
    const flow = loginFlow = {cookies:{},key:null};
    const {result,headers} = await web('login/qrcode/unikey', {type:1},null,true);
    if (flow !== loginFlow) throw new Error('二维码已更换');
    flow.key = result.unikey || result.data?.unikey;
    if (!flow.key) throw new Error('网易云没有返回二维码（' + Number(result.code) + '）');
    qrCookies(headers,flow.cookies);
    delete flow.cookies.MUSIC_U;
    const device = flow.cookies.sDeviceId || 'unknown-' + Math.floor(Math.random()*1e6);
    flow.chain = 'v1_'+device+'_web_login_'+Date.now();
    const params = new URLSearchParams({codekey:flow.key,chainId:flow.chain,hdw_device:'web',hdw_appid:'web',hitExp:'1'});
    return { image:makeQr('https://music.163.com/st/platform/scanlogin?'+params) };
  }
  if (path === 'qr/check') {
    const flow = loginFlow;
    if (!flow?.key) return {code:800};
    if (!flow.pending) flow.pending = checkLogin(flow,input).finally(() => {flow.pending = null;});
    return flow.pending;
  }
  const auth = await session();
  if (path === 'status') return { profile:auth ? await account(auth) : null };
  if (!auth) throw new Error('请扫码登录网易云');
  const {id,offset=0} = input;
  switch (path) {
    case 'recommend': {
      const [daily,lists] = await Promise.allSettled([
        web('v3/discovery/recommend/songs',{},auth),web('v1/discovery/recommend/resource',{},auth)
      ]);
      if (!daily.value && !lists.value) throw daily.reason;
      return { tracks:tracks(daily.value?.data?.dailySongs || daily.value?.recommend),
        playlists:(lists.value?.recommend || []).map(p => playlist({...p, coverImgUrl:p.picUrl || p.coverImgUrl})) };
    }
    case 'playlists': {
      const uid = (user || await account(auth)).id;
      const d = await web('user/playlist',{uid,offset,limit:50,includeVideo:true},auth);
      return { playlists:(d.playlist || []).map(playlist),more:Boolean(d.more) };
    }
    case 'playlist': return page(auth,input);
    case 'search': {
      const d = await web('cloudsearch/pc',{s:input.query,type:1,limit:30,total:true,offset},auth);
      return { tracks:tracks(d.result?.songs), total:d.result?.songCount || 0 };
    }
    case 'lyric': {
      const d = await web('song/lyric',{id,lv:-1,tv:-1,kv:-1,rv:-1,_nmclfl:1},auth);
      return { lyric:d.lrc?.lyric || '', translation:d.tlyric?.lyric || '' };
    }
    case 'play': {
      if (Date.now()<cooldown) throw new Error('网易云请求受限，请稍后重试');
      const level = (await preferences()).settings?.level || 'standard';
      const d = await web('song/enhance/player/url/v1',{ids:[Number(id)],level,encodeType:level==='lossless'?'flac':'aac'},auth);
      const song = d.data?.find(t => String(t.id)===String(id));
      if (!song?.url || song.freeTrialInfo || song.freeTrialPrivilege?.cannotListen === true || Number(song.freeTrialPrivilege?.cannotListenReason || 0)) throw new Error('网易云未提供这首歌的整曲播放权限');
      return { url:mediaURL(song.url),listenId:id };
    }
    case 'listening': {
      const logs = [{action:'play',json:{id:input.ticket,time:input.seconds,end:input.ended?'playend':'interrupt',type:'song',download:0,mainsite:'1',mainsiteWeb:'1'}}];
      return web('feedback/weblog',{logs:JSON.stringify(logs)},auth);
    }
    default: throw new Error('当前版本不支持此操作');
  }
}

// The isolated frame may request only raster assets on known challenge CDNs.
// No user headers, cookies, arbitrary HTTP methods, or persistent cache.
const challengeHosts = new Set([
  'necaptcha.nosdn.127.net', 'necaptcha1.nosdn.127.net',
  'cstaticdun.126.net', 'cstaticdun1.126.net', 'acstatic-dun.126.net'
]);
export async function challengeImage(src, signal) {
  if (typeof src !== 'string' || src.length > 4096) throw new Error('无效图片地址');
  const url = new URL(src);
  if (!challengeHosts.has(url.hostname) || !/^https?:$/.test(url.protocol) ||
      url.port || url.username || url.password) throw new Error('未支持的验证图片域名 ' + url.hostname.slice(0,64));
  url.protocol = 'https:';
  const {blob} = await request(url.href, {Accept:'image/webp,image/png,image/jpeg,image/gif'}, null, signal, 2*1024*1024);
  const bytes = new Uint8Array(await blob.slice(0,12).arrayBuffer());
  const head = String.fromCharCode(...bytes);
  let type;
  if (head.startsWith('\x89PNG\r\n\x1a\n')) type = 'image/png';
  else if (head.startsWith('\xff\xd8\xff')) type = 'image/jpeg';
  else if (head.startsWith('RIFF') && head.slice(8)==='WEBP') type = 'image/webp';
  else if (/^GIF8[79]a/.test(head)) type = 'image/gif';
  else throw new Error('网易未返回可显示的图片');
  return blob.slice(0,blob.size,type);
}
