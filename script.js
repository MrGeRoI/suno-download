async function download(input) {
  const id = input.match(/[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}/i)?.[0];
  if (!id) throw new Error('Invalid clip ID');

  const url = input.trim() === id
    ? `https://d2lwuy8qc234o3.cloudfront.net/1/clip/${id}.m4a`
    : /^https?:\/\//i.test(input) ? input : `https://${input}`;

  const request = async (url, options) => {
    const r = await fetch(url, options);
    if (!r.ok) throw new Error(`HTTP ${r.status}: ${url}`);
    return r;
  };

  const rights = await (await request('/a/api/mango/rights', {
    method: 'POST',
    credentials: 'include',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({
      content_params: {content_id: id, content_type: 'clip'}
    })
  })).json();

  const enc = new TextEncoder();
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const {subtle} = crypto;

  const gcm = await subtle.importKey('raw',
    await subtle.digest('SHA-256', enc.encode(rights.glt)),
    'AES-GCM', false, ['decrypt']);

  const unwrap = s => {
    const b = b64(s);
    return subtle.decrypt({
      name: 'AES-GCM',
      iv: b.slice(0, 12),
      additionalData: enc.encode(id)
    }, gcm, b.slice(12));
  };

  const key = await subtle.importKey('raw',
    await unwrap(rights.key), 'AES-CTR', false, ['decrypt']);

  const data = await (await request(url)).arrayBuffer();

  const out = await subtle.decrypt({
    name: 'AES-CTR',
    counter: new Uint8Array(await unwrap(rights.iv)),
    length: 128
  }, key, data);

  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([out], {type: 'audio/mp4'}));
  a.download = `${id}.m4a`;
  a.click();

  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  return out.byteLength;
}
