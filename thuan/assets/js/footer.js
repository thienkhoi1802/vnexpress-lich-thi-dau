(() => {
  const footer = document.querySelector('footer.vne-footer');
  if (!footer) return;

  const footballFooter = footer.hasAttribute('data-football-footer');
  const android = footballFooter && /Android/i.test(navigator.userAgent);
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
    ['YouTube', 'https://www.youtube.com/channel/UCpK5nl5llhUL4QKq03qan8g?sub_confirmation=1', 'Social__YouTube__Monotone'],
    ['TikTok', 'https://www.tiktok.com/@vnexpress.official?lang=en', 'Social__TikTok__Monotone']
  ];
  // Dựng DOM: h(thẻ, thuộc tính, ...con); con là chuỗi (nguyên văn) hoặc phần tử, mảng được trải phẳng
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v); });
    el.append(...kids.flat().filter(k => k != null));
    return el;
  };
  const link = ([label, href]) => h('a', { href: href.startsWith('/') ? origin + href : href }, label);
  const menu = (items, className = '') => h('ul', { class: `vne-site-footer-menu ${className}`.trim() }, ...items.map(item => h('li', null, link(item))));
  const button = (label, href, icon) => h('vds-button', { variant: 'contained-bordered', size: 'sm', href, 'icon-left': icon }, label);
  const logo = name => h('vds-logo', { name, 'aria-hidden': 'true' });
  // AppIcon Marathon, Ngôi sao không có trong bộ VDS tự host: ảnh lấy từ Footer Mobile.svg
  const localIcon = name => h('img', { src: __vnRoot+`img/footer-app-${name}.png`, alt: '', loading: 'lazy' });
  const adInfo = button('Thông tin', 'https://eclick.vn/', footballFooter ? null : 'Megaphone__Regular');
  if (footballFooter) {
    adInfo.classList.add('vne-site-footer-ad-info');
    adInfo.prepend(h('span', { class: 'vne-site-footer-ad-logo', 'aria-hidden': 'true' }, logo('Logo__eClick__Logomark')));
  }
  const appIcon = name => h('img', { src: __vnRoot+`vds-0.5.0/logos/themeable/${name}.svg`, alt: '', loading: 'lazy' });
  const appLink = (label, href, mark, { mobileOnly = false, androidId, mobileLabel } = {}) =>
    h('a', {
      class: `vne-site-footer-app${mobileOnly ? ' vne-site-footer-mobile-app' : ''}`,
      href: android && androidId ? `https://play.google.com/store/apps/details?id=${androidId}` : href
    }, mark, h('span', null, mobileLabel ? h('span', { class: 'vne-site-footer-mobile-label' }, mobileLabel) : null, label));
  const mobileCategories = [
    ['Trang chủ', '/'], ...categories[0], ['Spotlight', '/spotlight'],
    ...categories[1].slice(0, 2), categories[1][3], categories[1][2], ...categories[1].slice(4),
    ...categories[2].slice(0, 3), primary[1], footballFooter ? ['Infographic', primary[2][1]] : primary[2], ...categories[2].slice(3)
  ];

  footer.classList.add('vne-site-footer');
  footer.removeAttribute('style');
  const sectionRow = (id, cls, title, ...rows) => h('section', { 'aria-labelledby': id },
    h('h2', { class: cls, id }, title), ...rows);
  const publisher = h('div', { class: 'vne-site-footer-publisher' },
    h('p', { class: 'vne-site-footer-mobile-title' }, h('strong', null, footballFooter ? link(['Báo điện tử VnExpress', '/']) : 'Báo điện tử VnExpress'), h('br'), 'Báo tiếng Việt nhiều người xem nhất'),
    h('p', null, h('strong', { class: 'vne-site-footer-desktop-title' }, 'Báo tiếng Việt nhiều người xem nhất', h('br')), 'Thuộc Bộ Khoa học và Công nghệ', h('br'), 'Số giấy phép: 548/GP-BTTTT do Bộ Thông tin và Truyền thông cấp ngày 24/08/2021'));
  const editor = h('div', { class: 'vne-site-footer-editor' },
    h('p', null, 'Tổng biên tập: Phạm Văn Hiếu'),
    h('p', null, 'Địa chỉ: Tầng 10, Tòa A FPT Tower, số 10 Phạm Văn Bạch, phường Cầu Giấy, Hà Nội', h('br'), 'Đường dây nóng: ', h('a', { href: 'tel:0838880123' }, '083 888 0123'), h('br'), 'Email: ', h('a', { href: 'mailto:bandoc@vnexpress.net' }, 'bandoc@vnexpress.net')));
  footer.replaceChildren(h('div', { class: 'vne-container' },
    h('div', { class: 'vne-site-footer-feedback' },
      h('vds-button', { variant: 'accent-subdued', 'full-width': true, href: `${origin}/lien-he-toa-soan`, 'icon-left': footballFooter ? 'Chat__Filled' : 'Chat__Regular' }, 'Phản hồi tới VnExpress')),
    h('div', { class: 'vne-site-footer-top' },
      h('nav', { class: 'vne-site-footer-desktop-nav vds-text-microcopy-label-regular-md', 'aria-label': 'Chuyên mục VnExpress' },
        menu(primary, 'vne-site-footer-primary'), categories.map(items => menu(items)), menu([...other, products[0]], 'vne-site-footer-other')),
      h('nav', { class: 'vne-site-footer-mobile-nav vds-text-microcopy-label-regular-md', 'aria-label': 'Chuyên mục VnExpress' },
        sectionRow('footer-categories', 'vds-text-microcopy-label-bold-md', 'Chuyên mục', menu(mobileCategories)),
        sectionRow('footer-other', 'vds-text-microcopy-label-bold-md', 'Khác', menu(other)),
        sectionRow('footer-products', 'vds-text-microcopy-label-bold-md', 'Sản phẩm khác', menu(products))),
      h('div', { class: 'vne-site-footer-contact vds-text-microcopy-label-regular-sm' },
        h('section', { class: 'vne-site-footer-download', 'aria-labelledby': 'footer-download' },
          h('h2', { class: 'vds-text-microcopy-label-regular-sm', id: 'footer-download' }, 'Tải ứng dụng'),
          h('div', { class: 'vne-site-footer-apps' },
            appLink('VnExpress', 'https://apps.apple.com/vn/app/vnexpress-net/id488630446', logo('Logo__VnExpress__Logomark__Standard'), { androidId: 'fr.playsoft.vnexpress' }),
            appLink('International', 'https://apps.apple.com/vn/app/vnexpress-international/id1435726486', appIcon('AppIcon__International'),
              { androidId: 'fo.vnexpress.eng', mobileLabel: footballFooter ? 'VnExpress ' : '' }),
            appLink('VnExpress Marathon', 'https://apps.apple.com/vn/app/vnexpress-marathon/id1564272167', localIcon('marathon'),
              { mobileOnly: true, androidId: 'fo.vne.marathon' }),
            appLink('Ngôi sao', 'https://apps.apple.com/vn/app/ngoisao-net/id1446684881', localIcon('ngoisao'),
              { mobileOnly: true, androidId: 'net.ngoisao.app' }))),
        sectionRow('footer-newsroom', 'vds-text-microcopy-label-regular-sm', 'Liên hệ tòa soạn',
          h('div', { class: 'vne-site-footer-contact-row' }, button('Gửi thư', `${origin}/lien-he-toa-soan`, 'Mail__Filled'), button('083 888 0123', 'tel:0838880123', 'Call__Filled'))),
        sectionRow('footer-advertising', 'vds-text-microcopy-label-regular-sm', 'Liên hệ quảng cáo',
          h('div', { class: 'vne-site-footer-contact-row' }, adInfo, button('090 293 9644', 'tel:0902939644', 'Call__Filled'))))),
    h('div', { class: 'vne-site-footer-brand-row' },
      h('a', { class: 'vne-site-footer-brand vds-text-microcopy-label-regular-sm', href: `${origin}/`, 'aria-label': 'Báo điện tử VnExpress' },
        h('span', null, 'Báo điện tử'), h('vds-logo', { name: 'Logo__VnExpress__Standard', 'aria-hidden': 'true' })),
      h('div', { class: 'vne-site-footer-utilities' },
        h('nav', { class: 'vne-site-footer-policies vds-text-microcopy-label-regular-sm', 'aria-label': 'Chính sách sử dụng' },
          policies.map(([text, href, icon]) => h('a', { href: `${origin}${href}` }, h('vds-icon', { name: footballFooter ? `${{ Document: 'ClipboardText', ShieldCheckmark: 'ShieldTask' }[icon] || icon}__Filled__20` : `${icon}__Regular__24`, 'aria-hidden': 'true' }), h('span', null, text))),
          h('a', { class: 'vne-site-footer-rss', href: `${origin}/rss` }, 'RSS')),
        h('div', { class: 'vne-site-footer-social' },
          h('span', { class: 'vds-text-microcopy-label-regular-sm' }, h('span', { class: 'vne-site-footer-follow-desktop' }, 'Theo dõi VnExpress trên'), h('span', { class: 'vne-site-footer-follow-mobile' }, 'Theo dõi')),
          h('div', { class: 'vne-site-footer-social-links' },
            social.map(([text, href, icon]) => h('a', { href, 'aria-label': text, title: text }, h('vds-icon', { name: icon, 'aria-hidden': 'true' }))),
            h('a', { class: 'vne-site-footer-social-rss', href: `${origin}/rss`, 'aria-label': 'RSS' }, h('vds-icon', { name: 'Rss__Filled__24', 'aria-hidden': 'true' })))))),
    h('div', { class: 'vne-site-footer-legal vds-text-article-paragraph-standard-regular-xs' },
      publisher, editor,
      h('p', { class: 'vne-site-footer-copyright' }, `© 1997-${new Date().getFullYear()}. Toàn bộ bản quyền thuộc VnExpress`))));
})();
