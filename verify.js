// No allow-same-origin: NetEase code must not see chats or the account store.
function challengePage(mode, cdn) {
  const send = (state, proof = '', token = '') => parent.postMessage({state, proof, token}, '*');
  send('boot');
  // Opaque WebViews throw on reading storage, even just to check its existence.
  // Supply disposable, frame-only storage when unavailable.
  for (const key of ['localStorage','sessionStorage']) {
    try { if (window[key]) continue; } catch {}
    const bag = new Map();
    try {
      Object.defineProperty(window,key,{value:{
        get length() { return bag.size; },
        key(i) { return Array.from(bag.keys())[i] ?? null; },
        getItem(k) { return bag.get(String(k)) ?? null; },
        setItem(k,v) { bag.set(String(k),String(v)); },
        removeItem(k) { bag.delete(String(k)); },
        clear() { bag.clear(); }
      }});
    } catch {}
  }
  try { void document.cookie; } catch {
    const jar = new Map();
    try {
      Object.defineProperty(document,'cookie',{
        get() { return [...jar].map(([k,v]) => k+'='+v).join('; '); },
        set(text) {
          const pair = String(text).split(';')[0], split = pair.indexOf('=');
          if (split>0) jar.set(pair.slice(0,split), pair.slice(split+1));
        }
      });
    } catch {}
  }
  function load(url) {
    return new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.onload = resolve;
      script.onerror = reject;
      script.src = url;
      document.head.append(script);
    });
  }
  const device = load('https://st.music.163.com/device/signature/create/deviceid.js')
    .then(() => window.createNEFingerprint({appId:'9d0ef7e0905d422cba1ecf7e73d77e67',timeout:6000}).getToken())
    .then(result => result?.token || '').catch(() => '');
  let finished = false, ready = false;
  const fail = error => {
    if (finished) return;
    const code = String(error?.code ?? '');
    send(ready ? 'runtime' : 'init', /^\d{1,8}$/.test(code) ? code : '');
  };
  load('https://' + cdn + '/load.min.js').then(() => {
    if (typeof window.initNECaptcha !== 'function') return send('loader');
    send('loaded');
    window.initNECaptcha({
      captchaId:'73a18dc827b24b18ad0783701a75277d',
      element:'#challenge', mode, protocol:'https',
      width:Math.min(320,document.documentElement.clientWidth-8)+'px',
      async onVerify(error, data) {
        if (finished) return;
        if (error || !data?.validate) return send('incomplete');
        finished = true;
        const token = await Promise.race([device,new Promise(resolve => setTimeout(() => resolve(''),4000))]);
        send('verified',data.validate,token);
      },
      onClose() { if (!finished) send('closed'); },
      onError:fail
    }, instance => {
      try {
        if (mode === 'popup') instance.popUp();
        ready = true;
        send('ready');
      } catch (error) { fail(error); }
    }, fail);
  }, () => send('loader')).catch(fail);
}

export function showVerification(container, done, backup = false) {
  const frame = document.createElement('iframe');
  frame.title = '网易安全验证';
  frame.setAttribute('sandbox','allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  frame.style.cssText = 'width:100%;height:352px;border:0;display:block;flex:none;background:white;border-radius:10px';
  let timer, stopped = false, alternate;
  function close() {
    stopped = true;
    clearTimeout(timer);
    window.removeEventListener('message',receive);
    frame.remove();
    alternate?.();
  }
  function finish(...args) {
    close();
    done(...args);
  }
  function waitFor(stage, ms) {
    clearTimeout(timer);
    timer = setTimeout(() => fail(stage),ms);
  }
  function fail(stage,code) {
    if (stopped) return;
    if (!backup && ['loader','init','runtime'].includes(stage)) {
      close();
      alternate = showVerification(container, done, true);
      return;
    }
    const message = {
      boot:'酒馆未打开验证窗口', loader:'网易验证脚本下载失败',
      init:'网易验证初始化失败', runtime:'网易验证题加载失败',
      incomplete:'验证未通过，请再试一次', closed:'验证已关闭，可以继续验证'
    }[stage];
    if (message) finish('error',message + (/^\d{1,8}$/.test(code) ? '（'+code+'）' : ''));
  }
  function receive(event) {
    if (stopped || event.source !== frame.contentWindow || event.origin !== 'null') return;
    const {state,proof,token} = event.data || {};
    if (state === 'boot') waitFor('loader',9000);
    else if (state === 'loaded') waitFor('init',16000);
    else if (state === 'ready') waitFor('closed',120000);
    else if (state === 'verified' && typeof proof === 'string' && proof.length > 0 &&
             proof.length <= 8192 && typeof token === 'string' && token.length <= 8192) {
      finish(state,proof,token);
    } else if (['loader','init','runtime','incomplete','closed'].includes(state)) fail(state,proof);
  }
  window.addEventListener('message',receive);
  const args = backup ? '"popup","cstaticdun1.126.net"' : '"embed","cstaticdun.126.net"';
  frame.srcdoc = '<!doctype html><html><head><base href="https://cstaticdun.126.net/"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"></head><body style="margin:0"><div id="challenge" style="margin:12px auto;width:fit-content"></div><script>(' + challengePage.toString() + ')('+args+')</script></body></html>';
  waitFor('boot',6000);
  container.append(frame);
  frame.scrollIntoView({block:'center'});
  return close;
}
