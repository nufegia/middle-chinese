// 線上版只讀同站的靜態檔。輸入和改讀都留在本機。
async function loadPart(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + ' ' + response.status);
  return response.json();
}

async function openSite() {
  const status = document.getElementById('loading');
  const main = document.getElementById('page');
  try {
    const parts = JSON.parse(document.getElementById('data').textContent);
    const data = Object.assign({}, ...await Promise.all(parts.map(loadPart)));
    startReader(data);
    main.removeAttribute('inert');
    status.remove();
  } catch (error) {
    console.error(error);
    status.textContent = '字表載入失敗。';
    const retry = document.createElement('button');
    retry.className = 'text-action';
    retry.textContent = '重新載入';
    retry.onclick = () => location.reload();
    status.append(retry);
  }
}
openSite();
