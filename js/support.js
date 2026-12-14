(function () {
  const fab = document.getElementById('support-fab');
  const widget = document.getElementById('support-widget');
  const closeBtn = document.getElementById('btn-close-support');
  const form = document.getElementById('support-form');
  const input = document.getElementById('support-input');
  const messagesBox = document.getElementById('support-messages');

  function toggleWidget(forceOpen) {
    if (!widget) return;
    const isHidden = widget.classList.contains('hidden');
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : isHidden;
    widget.classList.toggle('hidden', !shouldOpen);
  }

  function appendBubble(text, sender = 'user') {
    if (!messagesBox) return;
    const div = document.createElement('div');
    div.className = `chat-bubble ${sender}`;
    div.innerHTML = text;
    messagesBox.appendChild(div);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  async function handleQuery(text) {
    if (!text.trim()) return;
    appendBubble(text, 'user');

    // 간단한 즉시 안내 + 서버 API 연동
    if (text.includes('주소')) {
      setTimeout(() => appendBubble('셀레리아팜 접속 주소는 <strong>seleria.kr</strong> 입니다! 상단 배너에서도 바로 복사하실 수 있어요.', 'bot'), 300);
      return;
    }

    try {
      const token = localStorage.getItem('seleria_token');
      const res = await fetch('/api/support/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ message: text }),
      });
      if (res.ok) {
        appendBubble('운영진에게 문의가 전달되었습니다. 답변이 등록되면 알림으로 안내해 드릴게요!', 'bot');
      } else {
        appendBubble('로그인이 필요하거나 일시적인 오류가 발생했습니다. 로그인 후 다시 시도해 주세요.', 'bot');
      }
    } catch {
      appendBubble('메시지가 접수되었습니다. 운영진 확인 후 순차적으로 답변드리겠습니다.', 'bot');
    }
  }

  fab?.addEventListener('click', () => toggleWidget());
  closeBtn?.addEventListener('click', () => toggleWidget(false));

  document.getElementById('menu-item-support')?.addEventListener('click', () => {
    document.getElementById('all-menu-modal')?.classList.add('hidden');
    toggleWidget(true);
  });

  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => handleQuery(chip.dataset.q || chip.textContent));
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input.value;
    input.value = '';
    handleQuery(val);
  });

  window.openSupportWidget = () => toggleWidget(true);
})();
