// 検索サイト定義
const SITES = {
    mercariSold: (q) =>
        `https://jp.mercari.com/search?keyword=${enc(q)}&status=sold_out&order=desc&sort=created_time`,
    mercariActive: (q) =>
        `https://jp.mercari.com/search?keyword=${enc(q)}&order=desc&sort=created_time`,
    yahooCompleted: (q) =>
        `https://auctions.yahoo.co.jp/closedsearch/closedsearch?p=${enc(q)}&va=${enc(q)}&exflg=1&b=1&n=50`,
    yahooActive: (q) =>
        `https://auctions.yahoo.co.jp/search/search?p=${enc(q)}&va=${enc(q)}&exflg=1&b=1&n=50`,
    rakumaLink: (q) =>
        `https://fril.jp/search/${enc(q)}`,
    surugayaLink: (q) =>
        `https://www.suruga-ya.jp/search?category=&search_word=${enc(q)}&restrict%5B%5D=used`,
    amazonLink: (q) =>
        `https://www.amazon.co.jp/s?k=${enc(q)}&i=stripbooks&rh=p_n_condition-type%3A2188356051`,
    bookoffLink: (q) =>
        `https://shopping.bookoff.co.jp/search/keyword/${enc(q)}`,
};

function enc(str) {
    return encodeURIComponent(str);
}

let currentCategory = '';

// カテゴリ設定
function setCategory(category) {
    const input = document.getElementById('searchInput');

    // トグル動作
    if (currentCategory === category) {
        currentCategory = '';
        document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
        return;
    }

    currentCategory = category;
    document.querySelectorAll('.tag').forEach(t => {
        t.classList.toggle('active', t.textContent === category);
    });

    // 既存の入力の末尾にカテゴリが含まれていなければ追加のヒントとして表示
    if (input.value && !input.value.includes(category)) {
        input.placeholder = `${category}を含めて検索します`;
    }
}

// クイック検索
function quickSearch(term) {
    document.getElementById('searchInput').value = term;
    searchAll();
}

// 全サイト検索
function searchAll() {
    const input = document.getElementById('searchInput');
    let query = input.value.trim();

    if (!query) {
        input.focus();
        input.style.borderColor = '#ef4444';
        setTimeout(() => { input.style.borderColor = ''; }, 1500);
        return;
    }

    // カテゴリが選択されていて、クエリに含まれていなければ付加
    if (currentCategory && !query.includes(currentCategory)) {
        query = `${query} ${currentCategory}`;
    }

    // リンクを設定
    Object.keys(SITES).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.href = SITES[id](query);
        }
    });

    // 結果表示
    const results = document.getElementById('results');
    results.style.display = 'block';
    document.getElementById('resultsTitle').innerHTML =
        `「<span>${escapeHtml(query)}</span>」の検索結果リンク`;

    // スクロール
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // 履歴に追加
    addHistory(query);
}

// 検索履歴
function addHistory(query) {
    let history = JSON.parse(localStorage.getItem('priceCheckHistory') || '[]');

    // 重複除去
    history = history.filter(h => h !== query);
    history.unshift(query);

    // 最大20件
    if (history.length > 20) history = history.slice(0, 20);

    localStorage.setItem('priceCheckHistory', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem('priceCheckHistory') || '[]');
    const section = document.getElementById('history');
    const list = document.getElementById('historyList');

    if (history.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';
    list.innerHTML = history
        .map(h => `<button class="history-item" onclick="quickSearch('${escapeHtml(h)}')">${escapeHtml(h)}</button>`)
        .join('');
}

function clearHistory() {
    localStorage.removeItem('priceCheckHistory');
    renderHistory();
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// Enterキーで検索
document.getElementById('searchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchAll();
});

// 初期化
renderHistory();
document.getElementById('searchInput').focus();
