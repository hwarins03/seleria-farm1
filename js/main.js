window.AppState = {
  user: null,
  notices: [],
  notifications: [],
  siteTexts: {},
};

window.showToast = function (msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3000);
};

// UI 권한 반영
function updateAuthUI() {
  const user = window.AppState.user;
  const sidebarAuthText = document.getElementById('sidebar-auth-text');
  const staffSection = document.getElementById('staff-nav-section');
  const navGuide = document.getElementById('nav-guide-desk');
  const navManager = document.getElementById('nav-manager-desk');
  const navGm = document.getElementById('nav-gm-desk');

  if (user) {
    if (sidebarAuthText) sidebarAuthText.textContent = `${user.gamertag} (${user.role.toUpperCase()})`;
    const role = user.role;
    const isStaff = ['guide', 'manager', 'gm'].includes(role);
    staffSection?.classList.toggle('hidden', !isStaff);
    navGuide?.classList.toggle('hidden', !['guide', 'manager', 'gm'].includes(role));
    navManager?.classList.toggle('hidden', !['manager', 'gm'].includes(role));
    navGm?.classList.toggle('hidden', role !== 'gm');
  } else {
    if (sidebarAuthText) sidebarAuthText.textContent = '로그인 / 회원가입';
    staffSection?.classList.add('hidden');
  }
}

// 로그인 / 회원가입 모달
window.openAuthModal = function (mode = 'login') {
  const modal = document.getElementById('auth-modal');
  const title = document.getElementById('auth-modal-title');
  const body = document.getElementById('auth-modal-body');
  if (!modal || !body) return;

  modal.classList.remove('hidden');

  if (mode === 'login') {
    title.textContent = '셀레리아팜 로그인';
    body.innerHTML = `
      <form id="login-form">
        <div class="form-group"><label>이메일</label><input type="email" id="login-email" class="form-input" required /></div>
        <div class="form-group"><label>비밀번호</label><input type="password" id="login-pw" class="form-input" required /></div>
        <button type="submit" class="btn-hero-primary" style="width:100%; margin-top:8px;">로그인</button>
      </form>
      <div style="display:flex; justify-content:space-between; margin-top:14px; font-size:13px;">
        <button class="header-text-btn" id="switch-to-register">회원가입</button>
        <button class="header-text-btn" id="switch-to-reset">비밀번호 찾기</button>
      </div>
    `;
    document.getElementById('switch-to-register')?.addEventListener('click', () => window.openAuthModal('register'));
    document.getElementById('switch-to-reset')?.addEventListener('click', () => window.openAuthModal('reset'));
    document.getElementById('login-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-pw').value;
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        localStorage.setItem('seleria_token', data.token);
        window.AppState.user = data.user;
        updateAuthUI();
        modal.classList.add('hidden');
        window.showToast(`${data.user.gamertag}님 환영합니다!`);
        window.SeleriaRouter.navigate(location.pathname, false);
      } else {
        window.showToast(data.error || '로그인에 실패했습니다.');
      }
    });
  } else if (mode === 'register') {
    title.textContent = '회원가입';
    body.innerHTML = `
      <form id="register-form">
        <div class="form-group"><label>이메일</label><input type="email" id="reg-email" class="form-input" required /></div>
        <div class="form-group"><label>마인크래프트 게이머태그</label><input type="text" id="reg-tag" class="form-input" required /></div>
        <div class="form-group"><label>비밀번호</label><input type="password" id="reg-pw" class="form-input" required /></div>
        <button type="submit" class="btn-hero-primary" style="width:100%; margin-top:8px;">가입하기</button>
      </form>
      <button class="header-text-btn" style="margin-top:12px;" id="switch-to-login">← 로그인으로 돌아가기</button>
    `;
    document.getElementById('switch-to-login')?.addEventListener('click', () => window.openAuthModal('login'));
    document.getElementById('register-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = document.getElementById('reg-email').value;
      const gamertag = document.getElementById('reg-tag').value;
      const password = document.getElementById('reg-pw').value;
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, gamertag, password }),
      });
      const data = await res.json();
      if (res.ok) {
        window.showToast('회원가입이 완료되었습니다! 로그인해 주세요.');
        window.openAuthModal('login');
      } else {
        window.showToast(data.error || '회원가입 실패');
      }
    });
  } else if (mode === 'reset') {
    title.textContent = '비밀번호 찾기';
    body.innerHTML = `
      <div class="form-group"><label>가입한 이메일</label><input type="email" id="reset-email" class="form-input" /></div>
      <button class="header-pill-btn" id="btn-send-code" style="margin-bottom:12px;">인증번호 발송</button>
      <div class="form-group"><label>인증번호</label><input type="text" id="reset-code" class="form-input" /></div>
      <div class="form-group"><label>새 비밀번호</label><input type="password" id="reset-new-pw" class="form-input" /></div>
      <button class="btn-hero-primary" id="btn-confirm-reset" style="width:100%;">비밀번호 재설정</button>
    `;
  }
};

window.handleLogout = function () {
  localStorage.removeItem('seleria_token');
  window.AppState.user = null;
  updateAuthUI();
  window.showToast('로그아웃 되었습니다.');
  window.SeleriaRouter.navigate('/home');
};

// 초기 데이터 로드
async function initApp() {
  const token = localStorage.getItem('seleria_token');
  if (token) {
    try {
      const res = await fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        window.AppState.user = data.user;
      }
    } catch {}
  }

  try {
    const nRes = await fetch('/api/notices');
    if (nRes.ok) {
      const nData = await nRes.json();
      window.AppState.notices = nData.notices || [];
    }
  } catch {}

  updateAuthUI();
  window.SeleriaRouter.navigate(location.pathname || '/home', false);
}

// 공통 이벤트 바인딩
document.addEventListener('DOMContentLoaded', () => {
  // 사이드바 라우팅
  document.querySelectorAll('.nav-item, .brand-logo').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      if (btn.dataset.route) window.SeleriaRouter.navigate(btn.dataset.route);
    });
  });

  // 모바일 사이드바 토글
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  document.getElementById('mobile-menu-toggle')?.addEventListener('click', () => {
    sidebar?.classList.add('open');
    backdrop?.classList.remove('hidden');
  });
  const closeSidebar = () => {
    sidebar?.classList.remove('open');
    backdrop?.classList.add('hidden');
  };
  document.getElementById('mobile-sidebar-close')?.addEventListener('click', closeSidebar);
  backdrop?.addEventListener('click', closeSidebar);

  // 전체 메뉴 모달 열기/닫기/검색 필터
  const allMenuModal = document.getElementById('all-menu-modal');
  const openAllMenu = () => allMenuModal?.classList.remove('hidden');
  document.getElementById('btn-open-all-menu-side')?.addEventListener('click', openAllMenu);
  document.getElementById('btn-open-all-menu-top')?.addEventListener('click', openAllMenu);
  document.getElementById('header-search-trigger')?.addEventListener('click', openAllMenu);
  document.getElementById('btn-close-all-menu')?.addEventListener('click', () => allMenuModal?.classList.add('hidden'));

  document.querySelectorAll('.menu-grid-item[data-route]').forEach((item) => {
    item.addEventListener('click', () => {
      allMenuModal?.classList.add('hidden');
      window.SeleriaRouter.navigate(item.dataset.route);
    });
  });

  document.getElementById('all-menu-filter')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('.menu-grid-item').forEach((item) => {
      item.style.display = item.textContent.toLowerCase().includes(q) ? 'flex' : 'none';
    });
  });

  // 상단 내 정보 & 사이드바 로그인 버튼
  document.getElementById('btn-header-mypage')?.addEventListener('click', () => window.SeleriaRouter.navigate('/mypage'));
  document.getElementById('btn-auth-sidebar')?.addEventListener('click', () => {
    if (window.AppState.user) window.SeleriaRouter.navigate('/mypage');
    else window.openAuthModal('login');
  });
  document.getElementById('btn-close-auth')?.addEventListener('click', () => {
    document.getElementById('auth-modal')?.classList.add('hidden');
  });

  // 알림 드롭다운 & 다크모드 토글
  document.getElementById('btn-notif')?.addEventListener('click', () => {
    document.getElementById('notif-dropdown')?.classList.toggle('hidden');
  });
  document.getElementById('btn-theme-toggle')?.addEventListener('click', (e) => {
    const isDark = document.body.dataset.theme === 'dark';
    document.body.dataset.theme = isDark ? 'light' : 'dark';
    e.currentTarget.textContent = isDark ? '🌙' : '☀️';
  });

  window.addEventListener('popstate', () => window.SeleriaRouter.navigate(location.pathname, false));
  initApp();
});
