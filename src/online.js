// 網路慢時仍可先輸入。載入的是固定資料檔，不含查詢內容。
const pendingInput = document.getElementById('q');
let isComposing = false;
const composition = event => { isComposing = event.type === 'compositionstart'; };
pendingInput.addEventListener('compositionstart', composition);
pendingInput.addEventListener('compositionend', composition);

async function fetchPart(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(url + ' ' + response.status);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// 連線中斷或伺服器暫時失敗時，只重試該份字表一次。缺檔或資料格式錯誤直接提示。
async function loadPart(url) {
  try {
    return await fetchPart(url);
  } catch (error) {
    if (!(error instanceof TypeError || error.status >= 500)) throw error;
    await new Promise(resolve => setTimeout(resolve, 350));
    return fetchPart(url);
  }
}

async function openSite() {
  const status = document.getElementById('loading');
  const main = document.getElementById('page');
  status.textContent = '正在載入字表…';
  let reader, blocks;
  try {
    const {program, parts} = JSON.parse(document.getElementById('data').textContent);
    [reader, ...blocks] = await Promise.all([import(program), ...parts.map(loadPart)]);
  } catch (error) {
    console.error(error);
    status.textContent = '字表載入失敗。';
    const retry = document.createElement('button');
    retry.className = 'text-action';
    retry.textContent = '重試';
    retry.onclick = openSite;
    status.append(retry);
    return;
  }
  pendingInput.removeEventListener('compositionstart', composition);
  pendingInput.removeEventListener('compositionend', composition);
  reader.startReader(Object.assign({}, ...blocks), isComposing);
  main.removeAttribute('aria-busy');
  for (const item of main.querySelectorAll('[inert]')) item.inert = false;
  status.remove();
}
openSite();
