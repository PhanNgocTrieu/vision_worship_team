/* Nối Slide maker với danh sách bài hát của site (../songs.json, sinh lúc build từ data/songs.xlsx):
     - ô "Thêm từ danh sách bài hát" phía trên các tab
     - mở trang với ?song=<slug> (nút "Tạo slide" ở trang bài hát)
   Chỉ điền tên bài và ca sĩ — danh sách bài hát không chứa lời. */

const catalogOption = (song) => [song.vi, song.en].filter(Boolean).join(' · ');

/** Mở bài: đã có tab cùng tên thì chuyển sang tab đó; tab đang mở còn trống thì điền vào; không thì thêm tab. */
function openCatalogSong(song) {
    const title = song.vi || song.en;
    const titleEn = song.vi ? song.en : '';
    setView('editor');
    setSongPanel('content');
    storeActiveSong();

    const existing = state.songs.findIndex((item) => item.title.trim() === title);
    if (existing !== -1) {
        selectSong(existing);
        toast(t('catalogOpened', { x: title }));
        return;
    }
    if (songHasContent(state.songs[state.activeSong])) addSong();
    $('title').value = title;
    $('titleEn').value = titleEn;
    $('artist').value = song.artist;
    $('bilingual').checked = titleEn !== '';
    syncBilingualUi();
    storeActiveSong();
    renderSongTabs();
    render();
    $('lyrics').focus();
    toast(t('catalogAdded', { x: title }));
}

async function initCatalog() {
    let songs;
    try {
        const response = await fetch('../songs.json');
        if (!response.ok) return;
        songs = await response.json();
    } catch (err) {
        return; // mở bằng file:// hoặc không có mạng — vẫn dùng được, chỉ thiếu ô chọn bài
    }

    const byOption = new Map();
    for (const song of songs) {
        const label = catalogOption(song);
        if (!label || byOption.has(label)) continue;
        byOption.set(label, song);
        const option = document.createElement('option');
        option.value = label;
        $('catalogList').appendChild(option);
    }
    const input = $('catalogInput');
    input.addEventListener('input', () => {
        const song = byOption.get(input.value);
        if (!song) return;
        input.value = '';
        openCatalogSong(song);
    });
    $('catalogBar').hidden = false;

    const slug = new URLSearchParams(location.search).get('song');
    if (slug === null) return;
    history.replaceState(null, '', location.pathname); // tải lại trang không thêm bài lần nữa
    const requested = songs.find((song) => song.slug === slug);
    if (requested) openCatalogSong(requested);
}

initCatalog();
