// common.js - localStorage 기반 통합 상태 관리 및 파스텔 사이드바 레이아웃 렌더링
const STORAGE_KEY = 'CAO_APP_STATE_V1';

const defaultState = {
    user: null, // { email, studentId, nickname, favCategory }
    dutchHistory: [], // { title, total, count, perPerson, date }
    gameStats: {
        rpsWin: 0,
        rpsDraw: 0,
        rpsLose: 0,
        bbWins: 0,
        bestReaction: null
    },
    favFoods: ['학식당 돈까스킹', '정문 앞 마라탕후루'],
    reviews: [
        { store: '학식당 돈까스킹', rating: 5, text: '공강 30분 컷 가능! 왕돈까스 가성비 최고입니다.', author: '23학번 컴공생', date: '2026-11-20' },
        { store: '정문 앞 마라탕후루', rating: 5, text: '조모임 끝나고 친구들이랑 꿔바로우 추가하면 딱이에요.', author: '맛집탐방러', date: '2026-11-21' },
        { store: '밤샘 카페 아지트', rating: 4, text: '콘센트 자리 많고 아메리카노 리필 할인돼서 시험기간 성지!', author: '카페인중독', date: '2026-11-22' }
    ],
    inquiries: []
};

function getAppState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultState));
            return JSON.parse(JSON.stringify(defaultState));
        }
        return { ...defaultState, ...JSON.parse(raw) };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultState));
    }
}

function saveAppState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function showToast(msg) {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = '✨ ' + msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s';
        setTimeout(() => toast.remove(), 300);
    }, 2600);
}

function logoutUser() {
    const state = getAppState();
    state.user = null;
    saveAppState(state);
    try {
        localStorage.removeItem('cao_current_user');
    } catch (e) {
        // ignore storage remove error
    }
    showToast('로그아웃 되었습니다.');
    setTimeout(() => {
        location.href = 'index.html';
    }, 600);
}

function renderLayout(activePage) {
    renderQuickDock(activePage);
    const state = getAppState();
    const headerEl = document.getElementById('app-header');
    if (headerEl) {
        const planPill = state.selectedPlan
            ? `<span class="pill-badge pill-pink" style="justify-content:center;">💎 Plus 구독중</span>`
            : `<span class="pill-badge pill-mint" style="justify-content:center;">🌿 캠퍼스 온라인</span>`;

        const authHtml = state.user
            ? `${planPill}
               <span class="user-badge">🎓 ${state.user.nickname} (${state.user.studentId})</span>
               <button class="auth-btn" onclick="logoutUser()">로그아웃</button>`
            : `${planPill}
               <a href="login.html" class="auth-btn">로그인</a>
               <a href="signup.html" class="auth-btn accent">회원가입</a>`;

        headerEl.innerHTML = `
            <a href="index.html" class="logo">🎓 CAO <span>Campus All In One</span></a>
            <nav>
                <a href="index.html" class="${activePage === 'index' ? 'active' : ''}">🏠 1. 홈 / 브리핑</a>
                <a href="tools.html" class="${activePage === 'tools' ? 'active' : ''}">🧮 2. 펀 &amp; 정산 툴</a>
                <a href="games.html" class="${activePage === 'games' ? 'active' : ''}">🎮 3. 미니게임 존</a>
                <a href="food.html" class="${activePage === 'food' ? 'active' : ''}">🍜 4. 캠퍼스 맛집 &amp; 리뷰</a>
                <a href="mypage.html" class="${activePage === 'mypage' ? 'active' : ''}">👤 5. 마이페이지</a>
                <a href="cs.html" class="${activePage === 'cs' ? 'active' : ''}">📢 6. 고객센터</a>
                <a href="subscribe.html" class="${activePage === 'subscribe' ? 'active' : ''}">💎 7. 멤버십 구독</a>
            </nav>
            <div class="auth-area">${authHtml}</div>
        `;
    }

    const footerEl = document.getElementById('app-footer');
    if (footerEl) {
        footerEl.innerHTML = `
            <p><strong>CAO (Campus All In One)</strong> | 대학생 공강·정산·캠퍼스 라이프 통합 포털</p>
            <p style="margin-top:4px;">Designed &amp; Coded by 2335035 진우성 | All Rights Reserved.</p>
        `;
    }
}

// 하단 퀵메뉴: 모든 페이지에서 공통으로 사용
function renderQuickDock(activePage) {
    // index.html에 직접 적혀 있던 퀵메뉴가 있으면 지워서 중복을 막음
    document.querySelectorAll('.quick-icon-dock').forEach(el => el.remove());

    const dock = document.createElement('aside');
    dock.className = 'quick-icon-dock';
    dock.setAttribute('aria-label', '빠른 이동 메뉴');
    dock.innerHTML = `
        <a href="index.html" class="quick-dock-item" data-tooltip="홈으로 이동">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 10.5L12 3l9 7.5"></path>
                <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"></path>
            </svg>
        </a>
        <div class="quick-dock-divider"></div>

        <a href="food.html" class="quick-dock-item" data-tooltip="캠퍼스 맛집 &amp; 리뷰">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 9l1.5-5h11L17 9"></path>
                <path d="M3 9a2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2 2 2 0 0 0 2 2 2 2 0 0 0 2-2"></path>
                <path d="M4.5 11v4"></path>
                <rect x="8" y="13" width="13" height="8" rx="2"></rect>
                <line x1="11" y1="16" x2="18" y2="16"></line>
                <line x1="11" y1="18.5" x2="16" y2="18.5"></line>
                <circle cx="19.5" cy="6.5" r="2.5"></circle>
            </svg>
        </a>

        <a href="games.html" class="quick-dock-item" data-tooltip="미니게임 존">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <line x1="12" y1="2.5" x2="12" y2="5"></line>
                <line x1="7.5" y1="3.8" x2="9" y2="5.8"></line>
                <line x1="16.5" y1="3.8" x2="15" y2="5.8"></line>
                <path d="M6.5 8.5h11a4.5 4.5 0 0 1 4.2 6l-1.2 3.5a2 2 0 0 1-2.8 1.1l-2.7-1.6H9l-2.7 1.6a2 2 0 0 1-2.8-1.1L2.3 14.5a4.5 4.5 0 0 1 4.2-6z"></path>
                <path d="M8 11.5v3M6.5 13h3"></path>
                <circle cx="16.5" cy="11.5" r="1"></circle>
                <circle cx="16.5" cy="14.5" r="1"></circle>
                <circle cx="15" cy="13" r="1"></circle>
                <circle cx="18" cy="13" r="1"></circle>
            </svg>
        </a>

        <a href="tools.html" class="quick-dock-item" data-tooltip="펀 &amp; 정산 툴">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.5 11.5A7.5 7.5 0 0 1 16.5 5.8"></path>
                <polyline points="14.5 6.3 17 6 16.5 3.5"></polyline>
                <path d="M19.5 12.5A7.5 7.5 0 0 1 7.5 18.2"></path>
                <polyline points="9.5 17.7 7 18 7.5 20.5"></polyline>
                <ellipse cx="12" cy="11" rx="4.5" ry="2"></ellipse>
                <path d="M7.5 11v3.5c0 1.1 2 2 4.5 2s4.5-.9 4.5-2V11"></path>
            </svg>
        </a>

        <div class="quick-dock-divider"></div>

        <a href="mypage.html" class="quick-dock-item" data-tooltip="마이페이지">
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8.5" r="3.5"></circle>
                <path d="M5 19.5a7 7 0 0 1 14 0"></path>
            </svg>
        </a>
    
    `;
    const current = dock.querySelector(`a[href="${activePage}.html"]`);
    if (current) current.classList.add('active');
    document.body.appendChild(dock);
}
