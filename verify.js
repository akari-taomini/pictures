// Run NetEase's interactive challenge in an opaque origin. The child receives
// neither the QR key nor account credentials, and cannot read the chat DOM.
function challengePage() {
  const send = (state, proof = '', token = '') => parent.postMessage({state, proof, token}, '*');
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
    .then(() => window.createNEFingerprint({appId:'9d0ef7e0905d422cba1ecf7e73d77e67', timeout:6000}).getToken())
    .then(value => value?.token || '').catch(() => '');
  let finished = false;
  load('https://cstaticdun.126.net/load.min.js').then(() => {
    window.initNECaptcha({
      captchaId:'73a18dc827b24b18ad0783701a75277d',
      element:'#challenge', mode:'popup', width:Math.min(320,innerWidth-12)+'px',
      async onVerify(error, data) {
        if (error || !data?.validate) return send('failed');
        finished = true;
        const token = await Promise.race([device,new Promise(resolve => setTimeout(() => resolve(''),4000))]);
        send('verified',data.validate,token);
      },
      onClose() { if (!finished) send('closed'); },
      onError() { if (!finished) send('failed'); }
    }, instance => { send('ready'); instance.popUp(); }, () => send('failed'));
  }).catch(() => send('failed'));
}

export function showVerification(container, done) {
  const frame = document.createElement('iframe');
  frame.title = '网易安全验证';
  frame.setAttribute('sandbox','allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  frame.style.cssText = 'width:100%;height:365px;border:none;display:block;flex:none';
  let timer = setTimeout(() => finish('failed'),25000);
  function close() {
    clearTimeout(timer);
    window.removeEventListener('message',receive);
    frame.remove();
  }
  function finish(state, proof, token) {
    close();
    done(state,proof,token);
  }
  function receive(event) {
    if (event.source !== frame.contentWindow || event.origin !== 'null') return;
    const {state,proof,token} = event.data || {};
    if (state === 'ready') {
      clearTimeout(timer);
      timer = setTimeout(() => finish('closed'),120000);
    } else if (state === 'verified' && typeof proof === 'string' && proof.length > 0 &&
               proof.length <= 8192 && typeof token === 'string' && token.length <= 8192) {
      finish(state,proof,token);
    } else if (state === 'failed' || state === 'closed') finish(state);
  }
  window.addEventListener('message',receive);
  frame.srcdoc = '<!doctype html><html><head><meta name="referrer" content="no-referrer"></head><body style="margin:0"><div id="challenge"></div><script>(' + challengePage.toString() + ')()</script></body></html>';
  container.append(frame);
  frame.scrollIntoView({block:'center'});
  return close;
}
