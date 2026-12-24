/* Đặt chế độ sáng / tối trước khi vẽ trang để không bị nháy màu (nạp trong <head>).
   Dùng chung khoá với phần còn lại của site (app/layout.tsx, ThemeToggle.tsx). */
(function () {
    let saved;
    try {
        saved = localStorage.getItem("lyricSlides.theme");
    } catch (e) {
        /* localStorage bị chặn → chế độ sáng */
    }
    document.documentElement.dataset.theme = saved === "dark" ? "dark" : "light";
})();
