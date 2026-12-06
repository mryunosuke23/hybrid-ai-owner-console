/**
 * ハイブリッドAI組織 オーナー専用コンソール — フロントエンド制御 (Public GitHub Pages対応・機密ゼロ設計)
 */
(() => {
  'use strict';

  const STORAGE_GAS_URL = 'hybrid_ai_owner_gas_url';
  const STORAGE_PASS_LOCAL = 'hybrid_ai_owner_pass_local';
  const STORAGE_PASS_SESSION = 'hybrid_ai_owner_pass_session';

  // 本番管理表「設定・運用ルール!A65:E76」確定6部門フォーメーション＆兼務・代替ルール（GAS未再デプロイ時の標準表示用）
  const DEFAULT_ORG_CHART = {
    title: '第5回AI会議合意＋2026-12-06 オーナー追加裁定：公開・流通2分割組込 確定版（3系統×2部門）',
    rows: [
      {
        dept: '1. 企画・脚本【必須】',
        ownerAi: 'Claude（3系統×2部門）',
        duty: '出口仕様から逆算した構想・脚本・根拠付き確定仕様の作成',
        rule: 'NG：未検証前提のまま仕様確定。自企画の評価は他系統AIへ委任。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '2. 制作【必須】',
        ownerAi: 'ChatGPT（3系統×2部門）',
        duty: '映像・音響の統合と完成品制作・正本版固定',
        rule: 'NG：仕様の無断変更・未完成品の完成報告。自作物の合否判定禁止。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '3. 独立検品【必須】',
        ownerAi: 'Gemini本家（3系統×2部門）',
        duty: '実機視聴・聴感実査・仕様照合・必須証拠4点ログ記録',
        rule: 'NG：自己検品・検品範囲の無限拡大・実機未実査のままPass判定。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '4. 研究分析【推奨】',
        ownerAi: 'Claude（3系統×2部門）',
        duty: '要約済の反応・市場データ分析と改善案の提示（※重い生データ収集は不担当）',
        rule: 'NG：推測の事実化・改善案なし報告。Claude枠逼迫時は研究分析を停止し企画・脚本を最優先。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '5. 統括・記録【必須】',
        ownerAi: 'ChatGPT（3系統×2部門）',
        duty: '優先順位・棚卸し・自律進行・稟議1枚化窓口',
        rule: 'NG：通常判断の人間丸投げ・制作物の合否判定（自作QA遮断）。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '6. 基盤・出口運用【必須】',
        ownerAi: '運営AG（Gemini）＋ Gemini本家（3系統×2部門）',
        duty: '管理画面・自動化・安全運用・復旧手順 ＋ 出口設計・配信準備・反応データ自動収集',
        rule: 'NG：無断権限拡大・正本一括上書き・無断外部公開（※外部公開実行のみオーナー稟議必須）。AG実装物はChatGPTまたはClaudeが独立検品。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: 'オーナー（決裁専念）',
        ownerAi: 'オーナー（日常業務配属ゼロ）',
        duty: '稟議決裁・最終採否・権限/課金/外部公開の承認のみ',
        rule: '日常業務・中継作業への配属ゼロ。原則「自律実行＋事後報告」で運用。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '兼務対策（安全弁3則）',
        ownerAi: '全AI共通【必須】',
        duty: '①GPT統括は制作物の合否判定禁止（自作QA遮断） ②Claude自企画の評価は他系統へ委任・枠逼迫時は研究停止→企画最優先 ③運営AG実装物はChatGPTまたはClaudeが独立検品',
        rule: '自己検品・同系統甘口検品を構造的に禁止。違反はL1機械ゲートでINVALID化。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '代替ルール（枠枯渇時）',
        ownerAi: 'ピンチヒッター【必須】',
        duty: '・Claude枯渇時：研究分析を停止→企画優先→枯渇時はChatGPTが企画代行（検品はGemini担当）\n・ChatGPT停止時：Claudeが統括・該当工程を代行\n・Gemini停止時：ChatGPT・Claudeが文面/技術照合を代行（※映像・聴感の未実査はPass禁止）',
        rule: '例外フラグ・理由を必須化。枠枯渇・代行が週2回以上で見直しトリガー発動。',
        writtenBy: 'AG / Gemini'
      },
      {
        dept: '見直しトリガー（定量3条件）',
        ownerAi: '組織ガバナンス【推奨】',
        duty: '①2週間運用しても人間中継が減らない ②枠枯渇・代行が週2回以上発生 ③2027/01/05 Claude Pro判定日に独自指摘数・停止回数の実測値で再評価',
        rule: '追加費用・権限拡大を伴わないため即日反映（異議があれば即復元可能）。',
        writtenBy: 'AG / Gemini'
      }
    ]
  };

  // 第1回〜第5回 振り返り会議 Googleスライド ポータル
  const MEETING_SLIDES = [
    {
      round: '第5回',
      date: '2026-12-06',
      isLatest: true,
      title: '公式6部門設計 ＆ 適任AI配属 確定レポート',
      url: 'https://docs.google.com/presentation/d/1i22wdhS1WNA4ySGzzjRymo01lzz1JXXrjfjD3IR9FE8/edit'
    },
    {
      round: '第4回',
      date: '2026-12-06',
      isLatest: false,
      title: 'ガバナンス2本立て（守り＋実行）オーナー決裁確定版',
      url: 'https://docs.google.com/presentation/d/1yiXNeavPJzeMmCvHvXXv22e4UJKALIhMbhg-tqZYf64/edit'
    },
    {
      round: '第3回',
      date: '2026-12-05',
      isLatest: false,
      title: 'Claudeへの投資価値 結論レポート（3AI全会一致）',
      url: 'https://docs.google.com/presentation/d/1LqFO02NRx-9V-Zn40Qr9OqSM91IY96lKZUKMxrNG1qk/edit'
    },
    {
      round: '第2回',
      date: '2026-12-05',
      isLatest: false,
      title: 'QAプロトコル策定 最終結論（全4巡・条件付き合意）',
      url: 'https://docs.google.com/presentation/d/1mdBv2JHfAF2odoSk8wYtuf7dsbU6PLP-SU3OW7ppAgk/edit'
    },
    {
      round: '第1回',
      date: '2026-12-05',
      isLatest: false,
      title: 'ハイブリッドAI組織 振り返り会議｜最終結論レポート（全3巡・条件付き合意）',
      url: 'https://docs.google.com/presentation/d/1eJ1cwHlcCBV6pWszIy33abLUK9fPOJSNmcDXO4L97mY/edit'
    }
  ];

  const state = {
    gasUrl: '',
    passcode: '',
    data: null,
    pendingDecision: null, // { task, choice }
    expandedTaskIds: new Set()
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  const el = {
    authGate: $('authGate'),
    authForm: $('authForm'),
    inputGasUrl: $('inputGasUrl'),
    inputPasscode: $('inputPasscode'),
    inputRemember: $('inputRemember'),
    authError: $('authError'),
    btnUnlock: $('btnUnlock'),

    appShell: $('appShell'),
    syncMeta: $('syncMeta'),
    btnRefresh: $('btnRefresh'),
    btnOpenOps: $('btnOpenOps'),

    decisionCounter: $('decisionCounter'),
    decisionList: $('decisionList'),

    kpiProgressVal: $('kpiProgressVal'),
    kpiProgressFill: $('kpiProgressFill'),
    kpiActiveNote: $('kpiActiveNote'),
    kpiTargetDate: $('kpiTargetDate'),
    kpiHealthy: $('kpiHealthy'),
    kpiWaiting: $('kpiWaiting'),
    kpiBlocked: $('kpiBlocked'),

    taskList: $('taskList'),
    pausedSection: $('pausedSection'),
    pausedSummary: $('pausedSummary'),
    pausedTaskList: $('pausedTaskList'),

    confirmModal: $('confirmModal'),
    confirmTitle: $('confirmTitle'),
    confirmTaskMeta: $('confirmTaskMeta'),
    subModeGroup: $('subModeGroup'),
    confirmMemoLabel: $('confirmMemoLabel'),
    confirmMemo: $('confirmMemo'),
    confirmError: $('confirmError'),
    btnCloseConfirm: $('btnCloseConfirm'),
    btnCancelConfirm: $('btnCancelConfirm'),
    btnSubmitConfirm: $('btnSubmitConfirm'),

    batonModal: $('batonModal'),
    batonMeta: $('batonMeta'),
    batonText: $('batonText'),
    btnCloseBaton: $('btnCloseBaton'),
    btnDoneBaton: $('btnDoneBaton'),
    btnCopyBaton: $('btnCopyBaton'),

    opsDrawer: $('opsDrawer'),
    btnCloseOps: $('btnCloseOps'),
    opsTaskSelect: $('opsTaskSelect'),
    opsTemplateSelect: $('opsTemplateSelect'),
    opsPromptOutput: $('opsPromptOutput'),
    btnCopyOpsPrompt: $('btnCopyOpsPrompt'),
    opsQaMatrix: $('opsQaMatrix'),
    opsRecentLogs: $('opsRecentLogs'),
    opsOrgCaption: $('opsOrgCaption'),
    opsOrgOwner: $('opsOrgOwner'),
    opsOrgDepts: $('opsOrgDepts'),
    opsOrgRules: $('opsOrgRules'),
    opsMeetingList: $('opsMeetingList'),
    opsSheetInfo: $('opsSheetInfo'),
    opsGasUrl: $('opsGasUrl'),
    btnSaveGasUrl: $('btnSaveGasUrl'),
    btnLockApp: $('btnLockApp'),

    toast: $('toast')
  };

  function esc(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.toast.hidden = true; }, 2600);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('クリップボードにコピーしました');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('クリップボードにコピーしました');
    }
  }

  // ---------- API Communication ----------
  async function fetchDashboard(gasUrl, passcode) {
    const url = new URL(gasUrl);
    url.searchParams.set('action', 'dashboard');
    url.searchParams.set('pass', passcode);
    url.searchParams.set('_t', String(Date.now()));

    const res = await fetch(url.toString(), { method: 'GET', redirect: 'follow' });
    const json = await res.json();
    if (!json.ok) {
      throw new Error(json.error || 'データの取得に失敗しました');
    }
    return json.data;
  }

  async function postDecision(payload) {
    // GAS Web Appでは text/plain でPOSTすることでCORSプリフライトを回避
    const res = await fetch(state.gasUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        pass: state.passcode,
        action: 'decide',
        ...payload
      }),
      redirect: 'follow'
    });
    const json = await res.json();
    if (!json.ok) {
      throw new Error(json.error || '決裁の反映に失敗しました');
    }
    return json;
  }

  // ---------- Render ----------
  function renderAll() {
    const d = state.data;
    if (!d) return;

    el.syncMeta.textContent = `最終同期：${d.fetchedAt || '--'}`;
    renderDecisions(d.tasks || []);
    renderKpi(d.kpi || {});
    renderTaskLists(d.tasks || []);
    renderOpsDrawer(d);
  }

  function renderDecisions(tasks) {
    const blocked = tasks.filter(t => t.ownerStatus === '自動ブロック');
    const waiting = tasks.filter(t => t.ownerStatus === 'オーナー判断待ち');
    const items = [...blocked, ...waiting];

    el.decisionCounter.textContent = `${items.length}件`;

    if (items.length === 0) {
      el.decisionList.innerHTML = `
        <div class="empty-peace">
          <span>✓</span>
          <span>いまオーナー判断が必要な案件はありません。すべての稼働案件は順調に進行中です。</span>
        </div>
      `;
      return;
    }

    el.decisionList.innerHTML = items.map(t => {
      const isBlocked = t.ownerStatus === '自動ブロック';
      const badgeClass = isBlocked ? 'badge-blocked' : 'badge-waiting';
      const badgeText = t.isAutoHold
        ? '自動HOLD（同一原因2回）'
        : t.isInvalid
          ? '自動ブロック（L1違反）'
          : 'オーナー判断待ち';

      const qaSummary = isBlocked
        ? `<div><strong>ブロック理由：</strong>${esc(t.isAutoHold ? t.qa5HoldAndAudit : t.qa2L1Gate)}</div>` +
          (t.qa4Evidence ? `<div><strong>証拠ログ：</strong>${esc(t.qa4Evidence)}</div>` : '')
        : (t.qa3L2Review ? `<div><strong>L2状況：</strong>${esc(t.qa3L2Review)}</div>` : '') +
          (t.qa4Evidence ? `<div><strong>要点：</strong>${esc(t.qa4Evidence)}</div>` : '');

      return `
        <article class="decision-card ${isBlocked ? 'is-blocked' : 'is-waiting'}">
          <div class="decision-top">
            <div>
              <div class="decision-meta-row">
                <span class="badge ${badgeClass}">${esc(badgeText)}</span>
                <span class="task-id-chip">${esc(t.id)}</span>
                <span class="dept-label">${esc(t.department)} ／ ${esc(t.assignee)}</span>
              </div>
              <h3 class="decision-title">${esc(t.title)}</h3>
            </div>
          </div>
          <p class="decision-summary">${esc(t.detail)}</p>
          ${qaSummary ? `<div class="decision-qa-box">${qaSummary}</div>` : ''}
          <div class="choice-row">
            <button class="btn-choice btn-choice-approve" type="button" data-task="${esc(t.id)}" data-choice="APPROVE">
              ① 承認して次へ進める
            </button>
            <button class="btn-choice btn-choice-fix" type="button" data-task="${esc(t.id)}" data-choice="DIRECT_FIX">
              ② 方針指定してやり直し
            </button>
            <button class="btn-choice btn-choice-hold" type="button" data-task="${esc(t.id)}" data-choice="HOLD_DEGRADE">
              ③ 保留・縮退モードで続行
            </button>
          </div>
        </article>
      `;
    }).join('');

    el.decisionList.querySelectorAll('.btn-choice').forEach(btn => {
      btn.addEventListener('click', () => {
        const task = (state.data.tasks || []).find(x => x.id === btn.dataset.task);
        if (task) openConfirmModal(task, btn.dataset.choice);
      });
    });
  }

  function renderKpi(kpi) {
    const pct = Math.max(0, Math.min(100, Number(kpi.overallProgressPct) || 0));
    el.kpiProgressVal.textContent = `${pct}%`;
    el.kpiProgressFill.style.width = `${pct}%`;
    el.kpiActiveNote.textContent = `稼働中 ${kpi.activeCount || 0}件（保留 ${kpi.pausedCount || 0}件は分母除外）`;
    el.kpiTargetDate.textContent = kpi.targetDate || '未設定';
    el.kpiHealthy.textContent = String(kpi.healthyCount || 0);
    el.kpiWaiting.textContent = String(kpi.waitingCount || 0);
    el.kpiBlocked.textContent = String(kpi.blockedCount || 0);
  }

  function buildStepperHtml(task) {
    const labels = ['作成', '機械', '検品', '完了'];
    const cur = task.stepIndex; // 0..4
    const isBlocked = task.ownerStatus === '自動ブロック';
    return `
      <div class="stepper" aria-label="4ステップ進捗：${esc(task.step)}">
        ${labels.map((label, idx) => {
          const stepNum = idx + 1;
          let cls = 'step-node';
          if (cur >= 4 || cur > stepNum) {
            cls += ' is-done';
          } else if (cur === stepNum) {
            cls += isBlocked ? ' is-blocked' : ' is-current';
          }
          return `
            <div class="${cls}">
              <span class="step-dot"></span>
              <span class="step-label">${label}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function statusBadgeHtml(status) {
    if (status === '自動ブロック') return '<span class="badge badge-blocked">自動ブロック</span>';
    if (status === 'オーナー判断待ち') return '<span class="badge badge-waiting">判断待ち</span>';
    if (status === '一時停止・保留') return '<span class="badge badge-paused">保留</span>';
    return '<span class="badge badge-healthy">順調</span>';
  }

  function renderTaskRowHtml(t) {
    const isOpen = state.expandedTaskIds.has(t.id);
    const linkHtml = /^https?:\/\//i.test(t.artifactUrl)
      ? `<a class="detail-link" href="${esc(t.artifactUrl)}" target="_blank" rel="noopener noreferrer">${esc(t.artifactUrl)}</a>`
      : esc(t.artifactUrl || '未登録');

    const histHtml = (t.history && t.history.length > 0)
      ? `<div class="history-mini">${t.history.slice(0, 5).map(h =>
          `<div class="history-mini-item"><strong>${esc(h.timestamp)} [${esc(h.type)}]</strong> ${esc(h.memo)}</div>`
        ).join('')}</div>`
      : '<div class="detail-val">まだ決裁・差戻し履歴はありません。</div>';

    return `
      <div class="task-item ${isOpen ? 'is-open' : ''}" data-task-id="${esc(t.id)}">
        <button class="task-row" type="button" aria-expanded="${isOpen ? 'true' : 'false'}">
          <div class="task-main">
            <div class="task-head-line">
              <span class="task-id-chip">${esc(t.id)}</span>
              <span class="task-title-text">${esc(t.title)}</span>
            </div>
            <div class="task-sub-line">
              ${esc(t.department)} ／ ${esc(t.assignee)}${t.dueDate ? ` ・ 予定 ${esc(t.dueDate)}` : ''}
            </div>
          </div>
          ${buildStepperHtml(t)}
          <div class="task-status-cell">${statusBadgeHtml(t.ownerStatus)}</div>
          <svg class="chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
        </button>

        <div class="task-detail" ${isOpen ? '' : 'hidden'}>
          <div class="detail-grid">
            <div class="detail-card span-2">
              <div class="detail-label">現状詳細・オーナー確認事項</div>
              <div class="detail-val">${esc(t.detail)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">① 成果物ID / 版・作成者</div>
              <div class="detail-val">${esc(t.qa1ArtifactMeta)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">② L1機械ゲート判定</div>
              <div class="detail-val">${esc(t.qa2L1Gate)}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">③ L2判定・検品者・確認範囲</div>
              <div class="detail-val">${esc(t.qa3L2Review || '未検品')}</div>
            </div>
            <div class="detail-card">
              <div class="detail-label">⑤ 修正回数・自動HOLD・抜取・例外</div>
              <div class="detail-val">${esc(t.qa5HoldAndAudit)}</div>
            </div>
            <div class="detail-card span-2">
              <div class="detail-label">④ 証拠ログ（必須4点）</div>
              <div class="detail-val">${esc(t.qa4Evidence || '記録なし')}</div>
            </div>
            <div class="detail-card span-2">
              <div class="detail-label">成果物URL／保存先</div>
              <div class="detail-val">${linkHtml}</div>
            </div>
            <div class="detail-card span-2">
              <div class="detail-label">決裁・差戻し履歴</div>
              ${histHtml}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderTaskLists(tasks) {
    const active = tasks.filter(t => t.ownerStatus !== '一時停止・保留');
    const paused = tasks.filter(t => t.ownerStatus === '一時停止・保留');

    el.taskList.innerHTML = active.map(renderTaskRowHtml).join('');
    bindExpandListeners(el.taskList);

    if (paused.length > 0) {
      el.pausedSection.hidden = false;
      el.pausedSummary.textContent = `一時停止・保留中の案件（${paused.length}件）`;
      el.pausedTaskList.innerHTML = paused.map(renderTaskRowHtml).join('');
      bindExpandListeners(el.pausedTaskList);
    } else {
      el.pausedSection.hidden = true;
    }
  }

  function bindExpandListeners(container) {
    container.querySelectorAll('.task-row').forEach(rowBtn => {
      rowBtn.addEventListener('click', () => {
        const item = rowBtn.closest('.task-item');
        const id = item.dataset.taskId;
        const detail = item.querySelector('.task-detail');
        const opening = detail.hidden;
        detail.hidden = !opening;
        item.classList.toggle('is-open', opening);
        rowBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
        if (opening) state.expandedTaskIds.add(id);
        else state.expandedTaskIds.delete(id);
      });
    });
  }

  // ---------- Decision Modal ----------
  function openConfirmModal(task, choice) {
    state.pendingDecision = { task, choice };
    el.confirmError.hidden = true;
    el.confirmMemo.value = '';

    const titles = {
      APPROVE: '① 承認して次へ進める',
      DIRECT_FIX: '② 方針指定してやり直し',
      HOLD_DEGRADE: '③ 保留・縮退モードで続行'
    };
    const placeholders = {
      APPROVE: '任意：承認条件や次担当AIへの一言（空欄のまま確定できます）',
      DIRECT_FIX: '例：字幕タイムコードではなく音声側の無音区間を詰めて再出力してください',
      HOLD_DEGRADE: '例：Claude枠回復待ちのため縮退ルール適用。公開前にオーナー抜取確認を行う。'
    };

    el.confirmTitle.textContent = titles[choice] || '決裁を実行';
    el.confirmTaskMeta.textContent = `${task.id}｜${task.title}（${task.department} / ${task.assignee}）`;
    el.confirmMemo.placeholder = placeholders[choice] || '';
    el.subModeGroup.hidden = (choice !== 'HOLD_DEGRADE');
    el.confirmModal.hidden = false;
  }

  async function submitDecision() {
    if (!state.pendingDecision) return;
    const { task, choice } = state.pendingDecision;
    const memo = el.confirmMemo.value.trim();
    const subModeInput = document.querySelector('input[name="subMode"]:checked');
    const subMode = subModeInput ? subModeInput.value : 'DEGRADE';

    el.btnSubmitConfirm.disabled = true;
    el.btnSubmitConfirm.textContent = 'スプレッドシートへ反映中...';
    el.confirmError.hidden = true;

    try {
      const res = await postDecision({ taskId: task.id, choice, memo, subMode });
      state.data = res.data;
      el.confirmModal.hidden = true;
      renderAll();

      // Show baton instruction modal
      el.batonMeta.textContent = `${res.decision.taskId}：${res.decision.summaryLabel}（更新後工程：${res.decision.nextStep}）`;
      el.batonText.textContent = res.decision.instruction;
      el.batonModal.hidden = false;
    } catch (err) {
      el.confirmError.textContent = err.message;
      el.confirmError.hidden = false;
    } finally {
      el.btnSubmitConfirm.disabled = false;
      el.btnSubmitConfirm.textContent = '確定して管理表を更新';
    }
  }

  // ---------- Operator Backstage Drawer ----------
  function renderOpsDrawer(data) {
    const tasks = data.tasks || [];
    const prompts = (data.config && data.config.prompts) || [];
    const matrix = (data.config && data.config.qaMatrix) || [];

    // Task select
    const prevTask = el.opsTaskSelect.value;
    el.opsTaskSelect.innerHTML = tasks.map(t =>
      `<option value="${esc(t.id)}">${esc(t.id)}｜${esc(t.title)}</option>`
    ).join('');
    if (prevTask && tasks.some(t => t.id === prevTask)) el.opsTaskSelect.value = prevTask;

    // Template select
    const prevTpl = el.opsTemplateSelect.value;
    el.opsTemplateSelect.innerHTML = prompts.map((p, idx) =>
      `<option value="${idx}">${esc(p.name)}</option>`
    ).join('');
    if (prevTpl) el.opsTemplateSelect.value = prevTpl;

    updateOpsPromptPreview();

    // QA Matrix
    el.opsQaMatrix.innerHTML = matrix.map(m => `
      <div class="rule-card">
        <div class="rule-card-head">
          <span>${esc(m.layer)}</span>
          <span>${esc(m.ownerAi)}</span>
        </div>
        <div><strong>責務：</strong>${esc(m.scope)}</div>
        <div><strong>厳守：</strong>${esc(m.guard)}</div>
        <div><strong>縮退：</strong>${esc(m.fallback)}</div>
      </div>
    `).join('');

    // Recent Logs
    const logs = data.recentLogs || [];
    el.opsRecentLogs.innerHTML = logs.length
      ? logs.slice(0, 10).map(l => `
          <div class="rule-card">
            <div class="rule-card-head">
              <span>${esc(l.taskId)} [${esc(l.type)}]</span>
              <span>${esc(l.timestamp)}</span>
            </div>
            <div>${esc(l.memo)}</div>
          </div>
        `).join('')
      : '<div class="ops-desc">履歴はまだありません。</div>';

    // Org Chart & Meeting Portal
    renderOrgAndMeetings(data);

    // Sheet Info
    el.opsSheetInfo.innerHTML = `
      <div><strong>シート名：</strong>${esc(data.spreadsheetTitle || '--')}</div>
      <div><strong>最終同期：</strong>${esc(data.fetchedAt || '--')}</div>
      ${data.spreadsheetUrl ? `<div><a class="detail-link" href="${esc(data.spreadsheetUrl)}" target="_blank" rel="noopener noreferrer">連携スプレッドシートを開く ↗</a></div>` : ''}
    `;
    el.opsGasUrl.value = state.gasUrl;
  }

  function aiPillClass(ownerAi) {
    const s = String(ownerAi || '');
    if (/Claude/i.test(s)) return 'ai-claude';
    if (/ChatGPT|GPT/i.test(s)) return 'ai-gpt';
    if (/Gemini|AG/i.test(s)) return 'ai-gemini';
    return '';
  }

  function renderOrgAndMeetings(data) {
    const org = (data && data.config && data.config.orgChart && Array.isArray(data.config.orgChart.rows) && data.config.orgChart.rows.length > 0)
      ? data.config.orgChart
      : DEFAULT_ORG_CHART;

    el.opsOrgCaption.textContent = org.title || DEFAULT_ORG_CHART.title;

    const rows = org.rows || [];
    const ownerRow = rows.find(r => /オーナー/.test(r.dept));
    const deptRows = rows.filter(r => /^[1-6]\./.test(String(r.dept || '').trim()));
    const ruleRows = rows.filter(r => r !== ownerRow && !deptRows.includes(r));

    el.opsOrgOwner.innerHTML = ownerRow
      ? `
        <div class="org-owner-card">
          <div class="org-owner-head">
            <span class="org-owner-title">${esc(ownerRow.dept)}</span>
            <span class="org-owner-tag">${esc(ownerRow.ownerAi)}</span>
          </div>
          <div class="org-dept-duty"><strong>責務：</strong>${esc(ownerRow.duty)}</div>
          <div class="org-dept-duty">${esc(ownerRow.rule)}</div>
        </div>
      `
      : '';

    el.opsOrgDepts.innerHTML = deptRows.map(d => `
      <div class="org-dept-card">
        <div class="org-dept-head">
          <span class="org-dept-name">${esc(d.dept)}</span>
          <span class="org-ai-pill ${aiPillClass(d.ownerAi)}">${esc(d.ownerAi)}</span>
        </div>
        <div class="org-dept-duty"><strong>責務：</strong>${esc(d.duty)}</div>
        <div class="org-ng-line"><strong>境界・対策：</strong>${esc(d.rule)}</div>
      </div>
    `).join('');

    el.opsOrgRules.innerHTML = ruleRows.map(r => `
      <div class="rule-card">
        <div class="rule-card-head">
          <span>${esc(r.dept)}</span>
          <span class="org-ai-pill">${esc(r.ownerAi)}</span>
        </div>
        <div class="rule-card-body">${esc(r.duty)}</div>
        <div class="org-ng-line"><strong>適用・発動条件：</strong>${esc(r.rule)}</div>
      </div>
    `).join('');

    el.opsMeetingList.innerHTML = MEETING_SLIDES.map(m => `
      <a class="meeting-card" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">
        <div class="meeting-card-top">
          <div class="meeting-meta-left">
            <span class="meeting-round-badge">${esc(m.round)}</span>
            ${m.isLatest ? '<span class="meeting-latest-pill">最新</span>' : ''}
          </div>
          <span class="meeting-date">${esc(m.date)}</span>
        </div>
        <div class="meeting-title">${esc(m.title)}</div>
        <div class="meeting-link-hint">Googleスライドを開く ↗</div>
      </a>
    `).join('');
  }

  function updateOpsPromptPreview() {
    if (!state.data) return;
    const taskId = el.opsTaskSelect.value;
    const tplIdx = Number(el.opsTemplateSelect.value) || 0;
    const task = (state.data.tasks || []).find(t => t.id === taskId);
    const tpl = ((state.data.config && state.data.config.prompts) || [])[tplIdx];
    if (!task || !tpl) {
      el.opsPromptOutput.value = '';
      return;
    }
    const text = String(tpl.template || '')
      .replace(/\{\{業務ID\}\}/g, task.id)
      .replace(/\{\{案件名\}\}/g, task.title)
      .replace(/\{\{成果物URL\}\}/g, task.artifactUrl || '（管理表参照）')
      .replace(/\{\{実行担当\}\}/g, task.assignee || '未定');
    el.opsPromptOutput.value = text;
  }

  // ---------- Auth & Boot ----------
  async function connectAndLoad(gasUrl, passcode, remember) {
    el.btnUnlock.disabled = true;
    el.btnUnlock.textContent = '認証・同期中...';
    el.authError.hidden = true;
    try {
      const data = await fetchDashboard(gasUrl, passcode);
      state.gasUrl = gasUrl;
      state.passcode = passcode;
      state.data = data;

      localStorage.setItem(STORAGE_GAS_URL, gasUrl);
      if (remember) {
        localStorage.setItem(STORAGE_PASS_LOCAL, passcode);
        sessionStorage.removeItem(STORAGE_PASS_SESSION);
      } else {
        sessionStorage.setItem(STORAGE_PASS_SESSION, passcode);
        localStorage.removeItem(STORAGE_PASS_LOCAL);
      }

      el.authGate.hidden = true;
      el.appShell.hidden = false;
      renderAll();
    } catch (err) {
      el.authError.textContent = err.message;
      el.authError.hidden = false;
      el.authGate.hidden = false;
      el.appShell.hidden = true;
    } finally {
      el.btnUnlock.disabled = false;
      el.btnUnlock.textContent = 'コンソールを開く';
    }
  }

  async function refreshLive() {
    el.btnRefresh.disabled = true;
    try {
      state.data = await fetchDashboard(state.gasUrl, state.passcode);
      renderAll();
      showToast('最新データに同期しました');
    } catch (err) {
      showToast('同期エラー：' + err.message);
    } finally {
      el.btnRefresh.disabled = false;
    }
  }

  function initEvents() {
    el.authForm.addEventListener('submit', (e) => {
      e.preventDefault();
      connectAndLoad(el.inputGasUrl.value.trim(), el.inputPasscode.value.trim(), el.inputRemember.checked);
    });

    el.btnRefresh.addEventListener('click', refreshLive);
    el.btnOpenOps.addEventListener('click', () => { el.opsDrawer.hidden = false; });
    el.btnCloseOps.addEventListener('click', () => { el.opsDrawer.hidden = true; });
    el.opsDrawer.addEventListener('click', (e) => { if (e.target === el.opsDrawer) el.opsDrawer.hidden = true; });

    document.querySelectorAll('.drawer-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.drawer-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        const target = tab.dataset.tab;
        $('tabPrompt').hidden = (target !== 'prompt');
        $('tabRules').hidden = (target !== 'rules');
        $('tabOrg').hidden = (target !== 'org');
        $('tabSettings').hidden = (target !== 'settings');
      });
    });

    el.opsTaskSelect.addEventListener('change', updateOpsPromptPreview);
    el.opsTemplateSelect.addEventListener('change', updateOpsPromptPreview);
    el.btnCopyOpsPrompt.addEventListener('click', () => copyText(el.opsPromptOutput.value));

    el.btnSaveGasUrl.addEventListener('click', async () => {
      const nextUrl = el.opsGasUrl.value.trim();
      if (!nextUrl) return;
      state.gasUrl = nextUrl;
      localStorage.setItem(STORAGE_GAS_URL, nextUrl);
      await refreshLive();
    });

    el.btnLockApp.addEventListener('click', () => {
      localStorage.removeItem(STORAGE_PASS_LOCAL);
      sessionStorage.removeItem(STORAGE_PASS_SESSION);
      state.passcode = '';
      state.data = null;
      el.opsDrawer.hidden = true;
      el.appShell.hidden = true;
      el.inputPasscode.value = '';
      el.authGate.hidden = false;
    });

    // Confirm Modal
    el.btnCloseConfirm.addEventListener('click', () => { el.confirmModal.hidden = true; });
    el.btnCancelConfirm.addEventListener('click', () => { el.confirmModal.hidden = true; });
    el.btnSubmitConfirm.addEventListener('click', submitDecision);

    // Baton Modal
    el.btnCloseBaton.addEventListener('click', () => { el.batonModal.hidden = true; });
    el.btnDoneBaton.addEventListener('click', () => { el.batonModal.hidden = true; });
    el.btnCopyBaton.addEventListener('click', () => copyText(el.batonText.textContent));
  }

  function boot() {
    initEvents();

    const qs = new URLSearchParams(window.location.search);
    const urlFromQuery = qs.get('api') || '';
    const savedUrl = urlFromQuery || localStorage.getItem(STORAGE_GAS_URL) || '';
    const savedPass = localStorage.getItem(STORAGE_PASS_LOCAL) || sessionStorage.getItem(STORAGE_PASS_SESSION) || '';

    if (savedUrl) el.inputGasUrl.value = savedUrl;

    if (savedUrl && savedPass) {
      connectAndLoad(savedUrl, savedPass, Boolean(localStorage.getItem(STORAGE_PASS_LOCAL)));
    }
  }

  boot();
})();
