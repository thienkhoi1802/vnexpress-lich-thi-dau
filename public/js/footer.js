(() => {
  const footer = document.querySelector('footer.vne-footer');
  if (!footer) return;

  const origin = 'https://vnexpress.net';
  const primary = [['Trang chủ', '/'], ['Ảnh', '/anh'], ['Infographics', '/infographics']];
  const categories = [
    [['VnE-GO', '/vne-go'], ['Thời sự', '/thoi-su'], ['Thế giới', '/the-gioi'], ['Kinh doanh', '/kinh-doanh'], ['Khoa học công nghệ', '/khoa-hoc-cong-nghe'], ['Góc nhìn', '/goc-nhin']],
    [['Bất động sản', '/bat-dong-san'], ['Sức khỏe', '/suc-khoe'], ['Giải trí', '/giai-tri'], ['Thể thao', '/the-thao'], ['Pháp luật', '/phap-luat'], ['Giáo dục', '/giao-duc']],
    [['Đời sống', '/doi-song'], ['Xe', '/oto-xe-may'], ['Du lịch', '/du-lich'], ['Ý kiến', '/y-kien'], ['Tâm sự', '/tam-su'], ['Thư giãn', '/thu-gian']]
  ];
  const other = [['Mới nhất', '/tin-tuc-24h'], ['Xem nhiều', '/tin-xem-nhieu'], ['Tin nổi bật', '/tin-nong'], ['Lịch vạn niên', '/lich-van-nien']];
  const products = [['Rao vặt', 'https://raovat.vnexpress.net/'], ['International', 'https://e.vnexpress.net/'], ['Ngôi sao', 'https://ngoisao.vnexpress.net/']];
  const policies = [['Điều khoản sử dụng', '/dieu-khoan-su-dung', 'Document'], ['Chính sách bảo mật', '/chinh-sach-bao-mat', 'ShieldCheckmark'], ['Cookies', '/chinh-sach-cookies', 'Cookies']];
  const social = [
    ['Facebook', 'https://www.facebook.com/congdongvnexpress/', 'Social__Facebook__Monotone'],
    ['X', 'https://twitter.com/VnEnews', 'Social__XTwitter__Monotone'],
    ['YouTube', 'https://www.youtube.com/channel/UCpK5nl5llhUL4QKq03qan8g', 'Social__YouTube__Monotone'],
    ['TikTok', 'https://www.tiktok.com/@vnexpress.official', 'Social__TikTok__Monotone']
  ];
  const link = ([label, href]) => `<a href="${href.startsWith('/') ? origin + href : href}">${label}</a>`;
  const menu = (items, className = '') => `<ul class="vne-site-footer-menu ${className}">${items.map(item => `<li>${link(item)}</li>`).join('')}</ul>`;
  const button = (label, href, icon) => `<vds-button variant="contained-bordered" size="sm" href="${href}"${icon ? ` icon-left="${icon}__Regular"` : ''}>${label}</vds-button>`;
  const appLink = (label, href, logo, image = false, mobileOnly = false) => `<a class="vne-site-footer-app${mobileOnly ? ' vne-site-footer-mobile-app' : ''}" href="${href}">${image ? `<img src="/vds-0.5.0/logos/themeable/${logo}.svg" alt="" loading="lazy">` : `<vds-logo name="${logo}" aria-hidden="true"></vds-logo>`}<span>${label}</span></a>`;
  const mobileCategories = [
    ['Trang chủ', '/'], ...categories[0], ['Spotlight', '/spotlight'],
    ...categories[1].slice(0, 2), categories[1][3], categories[1][2], ...categories[1].slice(4),
    ...categories[2].slice(0, 3), primary[1], primary[2], ...categories[2].slice(3)
  ];

  footer.classList.add('vne-site-footer');
  footer.removeAttribute('style');
  footer.innerHTML = `
    <div class="vne-container">
      <div class="vne-site-footer-feedback">
        <vds-button variant="accent-subdued" full-width href="${origin}/lien-he-toa-soan" icon-left="Chat__Regular">Phản hồi tới VnExpress</vds-button>
      </div>
      <div class="vne-site-footer-top">
        <nav class="vne-site-footer-desktop-nav vds-text-microcopy-label-regular-md" aria-label="Chuyên mục VnExpress">
          ${menu(primary, 'vne-site-footer-primary')}
          ${categories.map(items => menu(items)).join('')}
          ${menu([...other, products[0]], 'vne-site-footer-other')}
        </nav>
        <nav class="vne-site-footer-mobile-nav vds-text-microcopy-label-regular-md" aria-label="Chuyên mục VnExpress">
          <section><h2 class="vds-text-microcopy-label-bold-md">Chuyên mục</h2>${menu(mobileCategories)}</section>
          <section><h2 class="vds-text-microcopy-label-bold-md">Khác</h2>${menu(other)}</section>
          <section><h2 class="vds-text-microcopy-label-bold-md">Sản phẩm khác</h2>${menu(products)}</section>
        </nav>
        <div class="vne-site-footer-contact vds-text-microcopy-label-regular-sm">
          <section class="vne-site-footer-download">
            <h2 class="vds-text-microcopy-label-regular-sm">Tải ứng dụng</h2>
            <div class="vne-site-footer-apps">
              ${appLink('VnExpress', 'https://apps.apple.com/vn/app/vnexpress-net/id488630446', 'Logo__VnExpress__Logomark__Standard')}
              ${appLink('International', 'https://apps.apple.com/vn/app/vnexpress-international/id1435726486', 'AppIcon__International', true)}
              ${appLink('VnExpress Marathon', 'https://apps.apple.com/vn/app/vnexpress-marathon/id1564272167', 'AppIcon__Marathon', true, true)}
              ${appLink('Ngôi sao', 'https://play.google.com/store/apps/details?id=net.ngoisao.app', 'AppIcon__NgoiSao', true, true)}
            </div>
          </section>
          <section>
            <h2 class="vds-text-microcopy-label-regular-sm">Liên hệ tòa soạn</h2>
            <div class="vne-site-footer-contact-row">
              ${button('Gửi thư', `${origin}/lien-he-toa-soan`, 'Mail')}
              ${button('083 888 0123', 'tel:0838880123', 'Call')}
            </div>
          </section>
          <section>
            <h2 class="vds-text-microcopy-label-regular-sm">Liên hệ quảng cáo</h2>
            <div class="vne-site-footer-contact-row">
              ${button('Thông tin', 'https://eclick.vn/', 'Megaphone')}
              ${button('090 293 9644', 'tel:0902939644', 'Call')}
            </div>
          </section>
        </div>
      </div>
      <div class="vne-site-footer-brand-row">
        <a class="vne-site-footer-brand vds-text-microcopy-label-regular-sm" href="${origin}/" aria-label="Báo điện tử VnExpress">
          <span>Báo điện tử</span><vds-logo name="Logo__VnExpress__Standard" aria-hidden="true"></vds-logo>
        </a>
        <div class="vne-site-footer-utilities">
          <nav class="vne-site-footer-policies vds-text-microcopy-label-regular-sm" aria-label="Chính sách sử dụng">
            ${policies.map(([label, href, icon]) => `<a href="${origin}${href}"><vds-icon name="${icon}__Regular__24" aria-hidden="true"></vds-icon><span>${label}</span></a>`).join('')}
            <a class="vne-site-footer-rss" href="${origin}/rss">RSS</a>
          </nav>
          <div class="vne-site-footer-social">
            <span class="vds-text-microcopy-label-regular-sm"><span class="vne-site-footer-follow-desktop">Theo dõi VnExpress trên</span><span class="vne-site-footer-follow-mobile">Theo dõi</span></span>
            <div class="vne-site-footer-social-links">
              ${social.map(([label, href, icon]) => `<a href="${href}" aria-label="${label}" title="${label}"><vds-icon name="${icon}" aria-hidden="true"></vds-icon></a>`).join('')}
              <a class="vne-site-footer-social-rss" href="${origin}/rss" aria-label="RSS"><vds-icon name="Rss__Filled__24" aria-hidden="true"></vds-icon></a>
            </div>
          </div>
        </div>
      </div>
      <div class="vne-site-footer-legal vds-text-article-paragraph-standard-regular-xs">
        <div class="vne-site-footer-publisher">
          <p class="vne-site-footer-mobile-title"><strong>Báo điện tử VnExpress</strong><br>Báo tiếng Việt nhiều người xem nhất</p>
          <p><strong class="vne-site-footer-desktop-title">Báo tiếng Việt nhiều người xem nhất<br></strong>Thuộc Bộ Khoa học và Công nghệ<br>Số giấy phép: 548/GP-BTTTT do Bộ Thông tin và Truyền thông cấp ngày 24/08/2021</p>
        </div>
        <div class="vne-site-footer-editor">
          <p>Tổng biên tập: Phạm Văn Hiếu</p>
          <p>Địa chỉ: Tầng 10, Tòa A FPT Tower, số 10 Phạm Văn Bạch, phường Cầu Giấy, Hà Nội<br>Đường dây nóng: <a href="tel:0838880123">083 888 0123</a><br>Email: <a href="mailto:bandoc@vnexpress.net">bandoc@vnexpress.net</a></p>
        </div>
        <p class="vne-site-footer-copyright">© 1997-${new Date().getFullYear()}. Toàn bộ bản quyền thuộc VnExpress</p>
      </div>
    </div>`;
})();
