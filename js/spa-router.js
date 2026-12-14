window.SeleriaRouter = (function () {
  const routes = {
    '/home': { title: '홈', render: renderHome },
    '/notices': { title: '새소식 · 공지사항', render: renderNotices },
    '/patchnotes': { title: '패치노트', render: renderPatchnotes },
    '/guide': { title: '게임 가이드', render: renderGuide },
    '/intro': { title: '서버 소개', render: renderIntro },
    '/mypage': { title: '내 정보', render: renderMyPage },
    '/staff/guide': { title: '가이드 전용실', render: renderStaffGuide },
    '/staff/manager': { title: '매니저 관리실', render: renderStaffManager },
    '/staff/gm': { title: 'GM 운영진 센터', render: renderStaffGM },
  };

  function navigate(path, push = true) {
    const cleanPath = routes[path] ? path : '/home';
    if (push) {
      history.pushState({ path: cleanPath }, '', cleanPath);
    }

    // 사이드바 active 상태 갱신
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.route === cleanPath);
    });

    // 상단 브레드크럼 갱신
    const breadcrumb = document.getElementById('header-breadcrumb');
    if (breadcrumb) breadcrumb.textContent = routes[cleanPath].title;

    // 모바일 사이드바 닫기
    document.getElementById('app-sidebar')?.classList.remove('open');
    document.getElementById('sidebar-backdrop')?.classList.add('hidden');

    // 본문 렌더링 및 최상단 스크롤
    const container = document.getElementById('app-content');
    if (container) {
      container.innerHTML = routes[cleanPath].render();
      bindPageEvents(cleanPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderHome() {
    const user = window.AppState?.user;
    const notices = window.AppState?.notices || [];
    const introText = window.AppState?.siteTexts?.heroSubtitle ||
      '농사·채굴·낚시·요리를 하며 나만의 농장을 가꾸는 따뜻한 마인크래프트 생활 서버입니다.';

    return `
      <!-- 1. 상단 내 정보 요약 카드 -->
      <section class="user-summary-card">
        <div class="user-profile-left">
          <div class="user-avatar-box">${user ? (user.gamertag?.[0] || 'S') : '🌾'}</div>
          <div>
            <div>
              <strong>${user ? user.gamertag : '로그인이 필요합니다'}</strong>
              ${user ? `<span class="role-badge">${user.role.toUpperCase()}</span>` : ''}
            </div>
            <p style="font-size:13px; color:var(--text-sub);">
              ${user ? `이메일: ${user.email}` : '로그인하고 내 정보와 알림, 고객센터 문의를 이용해 보세요.'}
            </p>
          </div>
        </div>
        <div class="user-summary-actions">
          ${user
            ? `<button class="header-pill-btn" data-nav="/mypage">내 정보 관리</button>`
            : `<button class="btn-hero-primary" id="home-login-btn" style="padding:9px 16px;">로그인하기</button>`
          }
        </div>
      </section>

      <!-- 2. 메인 히어로 배너 -->
      <section class="hero-banner">
        <div>
          <div class="hero-tag">✦ SELERIA FARM OFFICIAL PORTAL</div>
          <h1 class="hero-title">함께라서 더 포근한 농장,<br />우리의 셀레리아팜.</h1>
          <p class="hero-subtitle">${introText}</p>
          <div class="hero-btn-group">
            <button class="btn-hero-primary" data-nav="/intro">플레이 시작하기 ↗</button>
            <button class="btn-hero-secondary" data-nav="/guide">처음 오셨나요?</button>
          </div>
          <div class="server-status-bar">
            <span>Bedrock &amp; Java</span>
            <span>•</span>
            <button class="copy-ip-btn" id="btn-copy-server-ip">seleria.kr 📋</button>
            <span class="online-pill">서버 정상 운영중</span>
          </div>
        </div>
      </section>

      <!-- 3. 빠르게 찾아보기 -->
      <section class="section-block">
        <div class="section-header-row">
          <h2 class="section-title">빠르게 찾아보기</h2>
          <button class="header-pill-btn" id="home-open-all-menu">🔍 전체 메뉴</button>
        </div>
        <div class="quick-chips-row">
          <button class="quick-link-card" data-nav="/guide">📖 게임 가이드</button>
          <button class="quick-link-card" data-nav="/notices">📰 공지사항</button>
          <button class="quick-link-card" data-nav="/patchnotes">📜 패치노트</button>
          <button class="quick-link-card" data-nav="/intro">🌾 서버 소개</button>
          <button class="quick-link-card" data-nav="/mypage">👤 내 정보</button>
        </div>
      </section>

      <!-- 4. 하단 2단 피드 (새소식 목록 + 우측 서버 안내 카드) -->
      <section class="home-bottom-grid">
        <div class="news-feed-card">
          <div class="section-header-row" style="margin-bottom:12px;">
            <h2 class="section-title">새소식 · 공지사항</h2>
            <button class="header-text-btn" data-nav="/notices">모두 보기 ↗</button>
          </div>
          ${notices.length ? notices.slice(0, 4).map(n => `
            <div class="news-list-item" data-nav="/notices">
              <div>
                <span class="news-tag">${n.category || '공지'}</span>
                <strong>${n.title}</strong>
              </div>
              <span style="font-size:12px; color:var(--text-sub);">${n.created_at?.slice(0, 10) || '최신'} ↗</span>
            </div>
          `).join('') : `
            <div class="news-list-item" data-nav="/notices">
              <div><span class="news-tag">안내</span><strong>셀레리아팜 공식 홈페이지에 오신 것을 환영합니다!</strong></div>
              <span>↗</span>
            </div>
            <div class="news-list-item" data-nav="/guide">
              <div><span class="news-tag">가이드</span><strong>신규 유저를 위한 농장 시작 가이드</strong></div>
              <span>↗</span>
            </div>
          `}
        </div>

        <div class="promo-side-card" style="background: var(--bg-sidebar); display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <span class="role-badge" style="margin-left:0; margin-bottom:10px;">SELERIA GUIDE</span>
            <h3 style="font-size:22px; font-weight:800; margin-bottom:10px;">따뜻한 농장 생활의 시작</h3>
            <p style="font-size:14px; color:var(--text-sub); margin-bottom:18px;">
              도움이 필요하실 땐 언제든 우측 하단의 <strong>셀레리아팜 도우미(💬)</strong> 버튼을 눌러 문의해 주세요.
            </p>
          </div>
          <button class="btn-hero-primary" style="width:100%;" data-nav="/guide">가이드 바로가기 →</button>
        </div>
      </section>
    `;
  }

  function renderNotices() {
    const user = window.AppState?.user;
    const canWrite = user && ['manager', 'gm'].includes(user.role);
    const notices = window.AppState?.notices || [];

    return `
      <div class="page-card">
        <div class="section-header-row" style="margin-bottom:16px;">
          <div>
            <h1 class="section-title" style="font-size:24px;">새소식 · 공지사항</h1>
            <p style="font-size:13px; color:var(--text-sub);">셀레리아팜의 최신 소식과 중요 안내입니다.</p>
          </div>
          ${canWrite ? `<button class="btn-hero-primary" id="btn-new-notice">+ 공지 작성</button>` : ''}
        </div>
        <div id="notice-editor-box" class="hidden" style="margin-bottom:20px; padding:16px; background:var(--bg-sidebar); border-radius:12px;">
          <div class="form-group"><label>제목</label><input id="notice-title-input" class="form-input" placeholder="공지 제목" /></div>
          <div class="form-group"><label>내용</label><textarea id="notice-content-input" class="form-input" rows="4" placeholder="공지 내용"></textarea></div>
          <button class="btn-hero-primary" id="btn-submit-notice">등록하기</button>
        </div>
        <div>
          ${notices.length ? notices.map(n => `
            <div style="padding:16px 0; border-bottom:1px solid var(--border-color);">
              <span class="news-tag">${n.category || '공지'}</span>
              <strong style="font-size:16px;">${n.title}</strong>
              <p style="font-size:14px; color:var(--text-sub); margin-top:8px; white-space:pre-line;">${n.content}</p>
            </div>
          `).join('') : '<p style="color:var(--text-sub);">등록된 공지사항이 없습니다.</p>'}
        </div>
      </div>
    `;
  }

  function renderPatchnotes() {
    return `
      <div class="page-card">
        <h1 class="section-title" style="font-size:24px; margin-bottom:8px;">패치노트</h1>
        <p style="font-size:13px; color:var(--text-sub); margin-bottom:20px;">셀레리아팜 업데이트 내역입니다.</p>
        <div class="hero-banner" style="padding:28px; margin-bottom:20px;">
          <div>
            <div class="hero-tag">UPDATE LOG</div>
            <h2 style="font-size:22px; margin-bottom:6px;">농장의 새로운 이야기를 가장 먼저 만나보세요.</h2>
            <p style="font-size:13px; opacity:0.85;">새로운 콘텐츠부터 편의성 개선까지 모든 변화를 기록합니다.</p>
          </div>
        </div>
        <p style="color:var(--text-sub); font-size:14px;">최신 업데이트 내역이 이곳에 순차적으로 게시됩니다.</p>
      </div>
    `;
  }

  function renderGuide() {
    return `
      <div class="page-card">
        <h1 class="section-title" style="font-size:24px; margin-bottom:8px;">셀레리아 위키 · 게임 가이드</h1>
        <p style="font-size:13px; color:var(--text-sub); margin-bottom:20px;">처음 시작하는 농장 생활부터 콘텐츠 공략까지 안내합니다.</p>
        <div class="home-bottom-grid">
          <div class="page-card" style="background:var(--bg-sidebar);">
            <h3>01. 서버 접속 방법</h3>
            <p style="font-size:14px; color:var(--text-sub); margin-top:8px;">멀티플레이 → 서버 추가에서 주소 <strong>seleria.kr</strong>을 입력해 접속할 수 있습니다.</p>
          </div>
          <div class="page-card" style="background:var(--bg-sidebar);">
            <h3>02. 농장 시작하기</h3>
            <p style="font-size:14px; color:var(--text-sub); margin-top:8px;">스폰 NPC를 통해 기본 농기구와 씨앗을 받고 나만의 섬을 가꿔보세요.</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderIntro() {
    const isInitialAdmin = window.AppState?.user?.is_initial_admin;
    const introBody = window.AppState?.siteTexts?.serverIntro ||
      '셀레리아팜(SELERIA FARM)은 유저들이 함께 농장을 가꾸고 소통하며 힐링할 수 있는 마인크래프트 커뮤니티 서버입니다.';

    return `
      <div class="page-card">
        <div class="section-header-row" style="margin-bottom:14px;">
          <h1 class="section-title" style="font-size:24px;">셀레리아팜 서버 소개</h1>
          ${isInitialAdmin ? `<button class="header-pill-btn" id="btn-edit-intro">✏️ 소개글 수정 (최초관리자)</button>` : ''}
        </div>
        <p id="server-intro-text" style="font-size:15px; line-height:1.75; white-space:pre-line;">${introBody}</p>
      </div>
    `;
  }

  function renderMyPage() {
    const user = window.AppState?.user;
    if (!user) {
      return `
        <div class="page-card" style="text-align:center; padding:48px 24px;">
          <h2 style="margin-bottom:10px;">로그인이 필요한 메뉴입니다</h2>
          <p style="color:var(--text-sub); margin-bottom:20px;">내 정보 확인 및 비밀번호 변경을 위해 로그인해 주세요.</p>
          <button class="btn-hero-primary" id="mypage-login-btn">로그인 / 회원가입</button>
        </div>
      `;
    }
    return `
      <div class="home-bottom-grid">
        <div class="page-card">
          <h2 class="section-title" style="margin-bottom:16px;">내 계정 정보</h2>
          <p style="margin-bottom:8px;"><strong>게이머태그:</strong> ${user.gamertag}</p>
          <p style="margin-bottom:8px;"><strong>이메일:</strong> ${user.email}</p>
          <p style="margin-bottom:16px;"><strong>권한 등급:</strong> <span class="role-badge">${user.role.toUpperCase()}</span></p>
          <button class="header-pill-btn" id="btn-logout">로그아웃</button>
        </div>
        <div class="page-card">
          <h2 class="section-title" style="margin-bottom:16px;">보안 · 비밀번호 변경</h2>
          <div class="form-group"><label>새 비밀번호</label><input type="password" id="new-pw-input" class="form-input" placeholder="새 비밀번호 입력" /></div>
          <button class="btn-hero-primary" id="btn-change-pw">비밀번호 변경</button>
        </div>
      </div>
    `;
  }

  function renderStaffGuide() {
    return `<div class="page-card"><h1 class="section-title">🧭 가이드 전용실</h1><p style="margin-top:10px; color:var(--text-sub);">신규 유저 안내 매뉴얼 및 가이드 Q&amp;A 기록 공간입니다.</p></div>`;
  }

  function renderStaffManager() {
    return `<div class="page-card"><h1 class="section-title">📋 매니저 관리실</h1><p style="margin-top:10px; color:var(--text-sub);">공지사항 관리 및 커뮤니티 운영 현황을 확인합니다.</p></div>`;
  }

  function renderStaffGM() {
    return `
      <div class="page-card">
        <h1 class="section-title" style="margin-bottom:12px;">👑 GM 운영진 센터</h1>
        <p style="color:var(--text-sub); margin-bottom:20px;">유저 권한 관리, 게이머태그 수정 및 전체 공지 캐시 관리를 수행합니다.</p>
        <div id="gm-user-list-box">유저 목록을 불러오는 중...</div>
      </div>
    `;
  }

  function bindPageEvents(path) {
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });
    document.getElementById('home-login-btn')?.addEventListener('click', () => window.openAuthModal?.('login'));
    document.getElementById('mypage-login-btn')?.addEventListener('click', () => window.openAuthModal?.('login'));
    document.getElementById('home-open-all-menu')?.addEventListener('click', () => {
      document.getElementById('all-menu-modal')?.classList.remove('hidden');
    });
    document.getElementById('btn-copy-server-ip')?.addEventListener('click', () => {
      navigator.clipboard?.writeText('seleria.kr');
      window.showToast?.('서버 주소(seleria.kr)가 복사되었습니다!');
    });
    document.getElementById('btn-logout')?.addEventListener('click', () => window.handleLogout?.());
    if (path === '/notices') window.bindNoticeEvents?.();
    if (path === '/intro') window.bindIntroEvents?.();
    if (path === '/staff/gm') window.loadGMUsers?.();
  }

  return { navigate };
})();
