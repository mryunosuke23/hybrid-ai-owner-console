/**
 * ハイブリッドAI組織 オーナー専用プラットフォーム — GAS Webアプリ バックエンド
 *
 * 【セットアップ手順（3ステップ・完全無料）】
 * 1. コピー版スプレッドシート（AI自律型プロジェクト｜統括管理【QA・オーナー基盤検証コピー】）を開く
 * 2. メニュー「拡張機能」→「Apps Script」を開き、このコードをすべて貼り付けて保存
 * 3. スプレッドシートを再読み込みすると上部メニューに「🚀 オーナー基盤管理」が出るので、
 *    「初回パスコード（合言葉）を設定」を実行 → Apps Script側で
 *    「デプロイ」→「新しいデプロイ」→「ウェブアプリ（実行：自分 / アクセス：全員）」で公開URLを取得
 *
 * ※ 合言葉はスクリプトプロパティ（OWNER_PASSCODE）にのみ保存され、シートやGitHubには一切露出しません。
 */

const SHEET_NAMES = {
  TASKS: '★案件・QA管理',
  LOGS: '決裁・ナレッジ履歴',
  CONFIG: '設定・運用ルール',
  QUOTA: '利用枠管理'
};

const PROP_PASSCODE_KEY = 'OWNER_PASSCODE';
const TZ = 'Asia/Tokyo';

/**
 * スプレッドシートを開いた時に管理メニューを追加
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚀 オーナー基盤管理')
    .addItem('初回パスコード（合言葉）を設定', 'setupPasscodeDialog')
    .addItem('データ取得JSONをテスト表示', 'testDashboardPayload')
    .addToUi();
}

/**
 * メニューから合言葉を設定（PropertiesServiceへ安全保存）
 */
function setupPasscodeDialog() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt(
    'オーナー専用画面の合言葉（パスコード）設定',
    '初回アクセス時に入力する合言葉を入力してください（例：英数字・日本語どちらでも可）。\n※この値はGAS内部の安全なプロパティにのみ保存されます。',
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() !== ui.Button.OK) return;
  const code = (res.getResponseText() || '').trim();
  if (!code) {
    ui.alert('空の合言葉は設定できません。');
    return;
  }
  PropertiesService.getScriptProperties().setProperty(PROP_PASSCODE_KEY, code);
  ui.alert('合言葉を保存しました！\n次はApps Script画面から「デプロイ → 新しいデプロイ → ウェブアプリ」を実行してください。');
}

/**
 * テスト確認用ダイアログ
 */
function testDashboardPayload() {
  const payload = buildDashboardData_();
  SpreadsheetApp.getUi().alert(
    '稼働案件: ' + payload.kpi.activeCount + '件 / 全体進捗: ' + payload.kpi.overallProgressPct + '%\n' +
    '自動ブロック: ' + payload.kpi.blockedCount + '件 / 判断待ち: ' + payload.kpi.waitingCount + '件'
  );
}

/**
 * GET API: ダッシュボード全データ取得
 * 例: ?action=dashboard&pass=<合言葉>
 */
function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const auth = verifyPasscode_(params.pass || '');
    if (!auth.ok) {
      return jsonResponse_({ ok: false, error: auth.message, code: 'UNAUTHORIZED' });
    }
    const data = buildDashboardData_();
    return jsonResponse_({ ok: true, data: data });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

/**
 * POST API: オーナー3択決裁の実行（CORSプリフライト回避のため text/plain JSON 受信）
 * body: { pass, action: "decide", taskId, choice: "APPROVE"|"DIRECT_FIX"|"HOLD_DEGRADE", memo, subMode }
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);

    const auth = verifyPasscode_(body.pass || '');
    if (!auth.ok) {
      return jsonResponse_({ ok: false, error: auth.message, code: 'UNAUTHORIZED' });
    }

    if (body.action === 'decide') {
      const result = handleOwnerDecision_(body);
      SpreadsheetApp.flush();
      const refreshed = buildDashboardData_();
      return jsonResponse_({
        ok: true,
        decision: result,
        data: refreshed
      });
    }

    return jsonResponse_({ ok: false, error: '未対応のactionです: ' + body.action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/**
 * 合言葉照合
 */
function verifyPasscode_(inputPass) {
  const saved = PropertiesService.getScriptProperties().getProperty(PROP_PASSCODE_KEY);
  if (!saved) {
    return {
      ok: false,
      message: 'スプレッドシート側で合言葉が未設定です。メニュー「🚀 オーナー基盤管理 → 初回パスコード設定」を実行してください。'
    };
  }
  if (String(inputPass).trim() !== String(saved).trim()) {
    return { ok: false, message: '合言葉が一致しません。' };
  }
  return { ok: true };
}

/**
 * ダッシュボード表示用ペイロード構築
 */
function buildDashboardData_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const taskSheet = ss.getSheetByName(SHEET_NAMES.TASKS);
  const logSheet = ss.getSheetByName(SHEET_NAMES.LOGS);
  const cfgSheet = ss.getSheetByName(SHEET_NAMES.CONFIG);

  if (!taskSheet || !logSheet || !cfgSheet) {
    throw new Error('必須タブ（★案件・QA管理 / 決裁・ナレッジ履歴 / 設定・運用ルール）が見つかりません。');
  }

  // 1. KPI (Row 4)
  const kpiRow = taskSheet.getRange('A4:Q4').getDisplayValues()[0];
  const kpiRaw = taskSheet.getRange('A4:Q4').getValues()[0];
  const overallPctNum = typeof kpiRaw[2] === 'number'
    ? Math.round(kpiRaw[2] * 100)
    : parseInt(String(kpiRow[2]).replace(/[^0-9]/g, ''), 10) || 0;

  const kpi = {
    activeCount: Number(kpiRaw[0]) || 0,
    overallProgressPct: overallPctNum,
    targetDate: String(kpiRow[4] || '未設定'),
    healthyCount: Number(kpiRaw[6]) || 0,
    waitingCount: Number(kpiRaw[8]) || 0,
    blockedCount: Number(kpiRaw[10]) || 0,
    pausedCount: Number(kpiRaw[12]) || 0,
    protocolStatus: String(kpiRow[14] || '')
  };

  // 2. Logs (Row 2..last)
  const logLast = logSheet.getLastRow();
  const logs = [];
  if (logLast >= 2) {
    const logVals = logSheet.getRange(2, 1, logLast - 1, 9).getDisplayValues();
    for (let i = 0; i < logVals.length; i++) {
      const r = logVals[i];
      if (!r[2] && !r[1]) continue;
      logs.push({
        timestamp: r[0],
        logId: r[1],
        taskId: r[2],
        causeKey: r[3],
        type: r[4],
        actor: r[5],
        memo: r[6],
        instruction: r[7],
        activeFlag: r[8]
      });
    }
  }

  // Group logs by taskId (newest first)
  const logsByTask = {};
  for (let i = logs.length - 1; i >= 0; i--) {
    const l = logs[i];
    if (!logsByTask[l.taskId]) logsByTask[l.taskId] = [];
    logsByTask[l.taskId].push(l);
  }

  // 3. Tasks (Row 7..last)
  const taskLast = Math.max(taskSheet.getLastRow(), 7);
  const taskVals = taskSheet.getRange(7, 1, taskLast - 6, 17).getDisplayValues();
  const tasks = [];
  for (let i = 0; i < taskVals.length; i++) {
    const r = taskVals[i];
    const id = String(r[0] || '').trim();
    if (!id) continue;
    const stepStr = String(r[9] || '0_保留・未着手');
    const stepIndex = parseInt(stepStr.charAt(0), 10) || 0;
    const progressPct = parseInt(String(r[10]).replace(/[^0-9]/g, ''), 10) || 0;

    tasks.push({
      rowNumber: 7 + i,
      id: id,
      department: r[1],
      assignee: r[2],
      title: r[3],
      priority: r[4],
      artifactUrl: r[5],
      detail: r[6],
      dueDate: r[7],
      updatedAt: r[8],
      step: stepStr,
      stepIndex: stepIndex,
      progressPct: progressPct,
      ownerStatus: r[11], // 自動ブロック | オーナー判断待ち | 順調 | 一時停止・保留
      qa1ArtifactMeta: r[12],
      qa2L1Gate: r[13],
      qa3L2Review: r[14],
      qa4Evidence: r[15],
      qa5HoldAndAudit: r[16],
      isAutoHold: String(r[16]).indexOf('AUTO_HOLD') !== -1,
      isInvalid: String(r[13]).indexOf('INVALID') !== -1,
      history: logsByTask[id] || []
    });
  }

  // 4. Config / Rules / Prompt Templates
  const cfgBasic = cfgSheet.getRange('A4:C8').getDisplayValues().map(r => ({
    key: r[0], value: r[1], desc: r[2]
  }));
  const qaMatrix = cfgSheet.getRange('A12:E15').getDisplayValues().map(r => ({
    layer: r[0], ownerAi: r[1], scope: r[2], guard: r[3], fallback: r[4]
  }));
  const prompts = cfgSheet.getRange('A25:B27').getDisplayValues().map(r => ({
    name: r[0], template: r[1]
  }));

  // Org Chart & Governance Rules (設定・運用ルール!A65:E76)
  let orgChart = { title: '', rows: [] };
  if (cfgSheet.getLastRow() >= 67) {
    const orgRaw = cfgSheet.getRange('A65:E76').getDisplayValues();
    const orgTitle = String((orgRaw[0] && orgRaw[0][0]) || '').replace(/^▼\s*/, '').trim();
    const orgRows = orgRaw.slice(2)
      .filter(r => String(r[0] || '').trim() !== '')
      .map(r => ({
        dept: r[0],
        ownerAi: r[1],
        duty: r[2],
        rule: r[3],
        writtenBy: r[4]
      }));
    if (orgRows.length > 0) {
      orgChart = { title: orgTitle, rows: orgRows };
    }
  }

  // 5. Quota (利用枠管理タブの最新行 — ChatGPT/Codex CLI記録分のみ)
  const quota = { chatgpt: null, claude: null, gemini: null };
  const quotaSheet = ss.getSheetByName(SHEET_NAMES.QUOTA);
  if (quotaSheet && quotaSheet.getLastRow() >= 2) {
    const qLast = quotaSheet.getLastRow();
    const startRow = Math.max(2, qLast - 20);
    const qRows = quotaSheet.getRange(startRow, 1, qLast - startRow + 1, 7).getDisplayValues();
    for (let i = qRows.length - 1; i >= 0; i--) {
      const qr = qRows[i];
      if (!String(qr[0] || '').trim() && !String(qr[1] || '').trim()) continue;
      const fiveH = parseInt(String(qr[1]).replace(/[^0-9]/g, ''), 10);
      const weekly = parseInt(String(qr[2]).replace(/[^0-9]/g, ''), 10);
      quota.chatgpt = {
        fetchedAt: String(qr[0] || '').trim(),
        fiveHourRemainingPct: isNaN(fiveH) ? null : fiveH,
        weeklyRemainingPct: isNaN(weekly) ? null : weekly,
        fiveHourReset: String(qr[3] || '').trim(),
        weeklyReset: String(qr[4] || '').trim(),
        method: String(qr[5] || '').trim(),
        note: String(qr[6] || '').trim()
      };
      break;
    }
  }

  return {
    spreadsheetTitle: ss.getName(),
    spreadsheetUrl: ss.getUrl(),
    fetchedAt: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm:ss'),
    kpi: kpi,
    tasks: tasks,
    recentLogs: logs.slice(-20).reverse(),
    quota: quota,
    config: {
      basic: cfgBasic,
      qaMatrix: qaMatrix,
      prompts: prompts,
      orgChart: orgChart
    }
  };
}

/**
 * オーナー3択決裁の実行
 * ① 管理表ステータス更新
 * ② 決裁・ナレッジ履歴へ自動追記（必要に応じて既存有効差戻しをリセット済化）
 * ③ 次担当AIへ渡す指示文（追記リレー準拠）を自動生成して返却
 */
function handleOwnerDecision_(body) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const taskSheet = ss.getSheetByName(SHEET_NAMES.TASKS);
  const logSheet = ss.getSheetByName(SHEET_NAMES.LOGS);

  const taskId = String(body.taskId || '').trim();
  const choice = String(body.choice || '').trim(); // APPROVE | DIRECT_FIX | HOLD_DEGRADE
  const ownerMemo = String(body.memo || '').trim();
  const subMode = String(body.subMode || 'DEGRADE').trim(); // HOLD_DEGRADE用: DEGRADE | PAUSE

  if (!taskId) throw new Error('業務IDが指定されていません。');

  // Find target row in ★案件・QA管理
  const lastRow = taskSheet.getLastRow();
  const values = taskSheet.getRange(7, 1, Math.max(lastRow - 6, 1), 17).getDisplayValues();
  let targetIdx = -1;
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim() === taskId) {
      targetIdx = i;
      break;
    }
  }
  if (targetIdx === -1) throw new Error('指定された業務IDが見つかりません: ' + taskId);

  const rowNum = 7 + targetIdx;
  const row = values[targetIdx];
  const dept = row[1];
  const assignee = row[2];
  const title = row[3];
  const artifactUrl = row[5];
  const curDetail = row[6];
  const curStep = row[9];
  const qa1Meta = row[12];
  const qa3L2 = row[14];
  const qa4Evidence = row[15];

  const nowDate = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
  const nowFull = Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
  const logId = 'DEC-' + Utilities.formatDate(new Date(), TZ, 'MMdd-HHmmss');

  // Determine latest active causeKey from logSheet if any
  let activeCauseKey = 'OWNER-DECISION';
  const logLast = logSheet.getLastRow();
  const activeRowsToReset = [];
  if (logLast >= 2) {
    const logVals = logSheet.getRange(2, 1, logLast - 1, 9).getDisplayValues();
    for (let i = 0; i < logVals.length; i++) {
      if (String(logVals[i][2]).trim() === taskId && String(logVals[i][8]).trim() === '有効') {
        activeRowsToReset.push(2 + i);
        if (logVals[i][3]) activeCauseKey = logVals[i][3];
      }
    }
  }

  let nextStep = curStep;
  let nextL2 = qa3L2;
  let nextDetail = curDetail;
  let logType = '';
  let logActiveFlag = 'リセット済';
  let instruction = '';
  let summaryLabel = '';

  if (choice === 'APPROVE') {
    // ① 承認して次へ進める
    summaryLabel = '承認して次へ進める';
    nextStep = (curStep === '1_作成') ? '2_L1機械'
      : (curStep === '2_L1機械') ? '3_L2検品'
      : '4_完了';
    logType = 'オーナー承認';
    // Clear owner-hold keywords in G & update O if L2 was 保留
    nextDetail = curDetail
      .replace(/決裁保留/g, 'オーナー承認済')
      .replace(/公開未承認/g, 'オーナー承認済')
      .replace(/作品完成保留/g, '完成承認済')
      .replace(/オーナー最終判断待ち/g, 'オーナー承認済')
      .replace(/オーナー決裁待ち/g, 'オーナー承認済');
    if (ownerMemo) nextDetail += ' 【' + nowDate + ' オーナー承認】' + ownerMemo;
    if (nextL2.indexOf('保留') !== -1 || !nextL2) {
      nextL2 = 'Pass｜オーナー承認｜確認済:オーナー最終裁定済 / 未確認:なし';
    }
    // Reset active rejection counts
    activeRowsToReset.forEach(r => logSheet.getRange(r, 9).setValue('リセット済'));

    instruction = [
      '【オーナー承認バトン｜追記リレー】',
      '■ 対象案件：' + taskId + '（' + title + '）',
      '■ 成果物版：' + qa1Meta,
      '■ 決裁結果：① 承認して次工程へ進行（更新後工程：' + nextStep + '）',
      '■ 成果物参照：' + (artifactUrl || '（管理表参照）'),
      '■ オーナー判断メモ：' + (ownerMemo || '特記事項なし。承認内容に沿って次工程へ進めてください。'),
      '■ 次担当AIへの依頼：',
      (nextStep === '4_完了'
        ? '本案件はオーナー承認により完了となりました。L3抜取監査担当（別AI）または統括（アイ）は、次工程への引継ぎ・アーカイブ格納を実施してください。'
        : '前工程が承認されました。' + dept + '（' + assignee + '）または担当検品AIは、' + nextStep + ' を開始してください。')
    ].join('\n');

  } else if (choice === 'DIRECT_FIX') {
    // ② 方針指定してやり直し
    summaryLabel = '方針指定してやり直し';
    nextStep = '1_作成';
    logType = 'オーナー方針差戻';
    const directive = ownerMemo || '証拠ログ4点に基づき仕様準拠へ修正し、再提出してください。';
    nextDetail = '【' + nowDate + ' オーナー方針差戻】' + directive + ' ／ ' + curDetail;
    // Reset active rejection counts so AUTO_HOLD cleanly unlocks
    activeRowsToReset.forEach(r => logSheet.getRange(r, 9).setValue('リセット済'));

    instruction = [
      '【オーナー方針指定・修正バトン｜追記リレー】',
      '■ 対象案件：' + taskId + '（' + title + '）',
      '■ 宛先担当：' + dept + ' / ' + assignee,
      '■ 決裁結果：② 方針指定してやり直し（同一原因カウントをリセットし作成工程へ戻しました）',
      '■ オーナー修正方針：' + directive,
      '■ 参照すべき証拠ログ（必須4点）：',
      (qa4Evidence || '（管理表の④証拠ログを参照）'),
      '■ 成果物参照：' + (artifactUrl || '（管理表参照）'),
      '■ 完了条件：方針に沿って修正し、成果物URLを更新したうえでL1機械ゲート→非作成AIによるL2検品へ再提出してください。'
    ].join('\n');

  } else if (choice === 'HOLD_DEGRADE') {
    // ③ 保留・縮退モードで続行
    if (subMode === 'PAUSE') {
      summaryLabel = '一時停止・保留';
      nextStep = '0_保留・未着手';
      logType = 'オーナー保留・縮退';
      logActiveFlag = '有効';
      nextDetail = '【' + nowDate + ' オーナー一時停止】' + (ownerMemo || '他優先案件のため一時保留') + ' ／ ' + curDetail;

      instruction = [
        '【オーナー一時停止・保留通知】',
        '■ 対象案件：' + taskId + '（' + title + '）',
        '■ 宛先担当：' + dept + ' / ' + assignee,
        '■ 決裁結果：③ 一時停止・保留（0_保留・未着手へ移行）',
        '■ 理由・メモ：' + (ownerMemo || '最優先案件（第1話完成）にリソースを集中するため一時保留します。'),
        '■ 依頼事項：現在の途中成果物を保存したまま作業を停止し、再開指示まで待機してください。'
      ].join('\n');
    } else {
      summaryLabel = '縮退モード適用（例外フラグ＋オーナー抜取）';
      nextStep = '3_L2検品';
      logType = 'オーナー保留・縮退';
      // Reset AUTO_HOLD lock if moving into controlled fallback mode
      activeRowsToReset.forEach(r => logSheet.getRange(r, 9).setValue('リセット済'));
      const reason = ownerMemo || 'AI利用枠枯渇または緊急進行のため縮退ルールを適用';
      nextL2 = 'Pass｜' + assignee + '（縮退代行）｜確認済:同主体確認済（例外:縮退適用・' + reason + '） / 未確認:オーナー抜取確認待ち';
      nextDetail = '【' + nowDate + ' 縮退例外適用】' + reason + ' ／ ' + curDetail;

      instruction = [
        '【縮退ルール適用バトン（第2回会議 例外プロトコル）】',
        '■ 対象案件：' + taskId + '（' + title + '）',
        '■ 宛先担当：' + dept + ' / ' + assignee,
        '■ 決裁結果：③ 縮退モードで続行（例外フラグ記録済・オーナー抜取確認前提）',
        '■ 適用理由：' + reason,
        '■ 成果物参照：' + (artifactUrl || '（管理表参照）'),
        '■ 厳守事項：AI枠枯渇時の縮退例外として記録しました。未確認範囲を明記し、オーナー抜取確認が最短で行える要点サマリーを添えて提出してください。'
      ].join('\n');
    }
  } else {
    throw new Error('不正な決裁種別です: ' + choice);
  }

  // 1. Update ★案件・QA管理 row (G: detail, I: updatedAt, J: step, O: L2)
  taskSheet.getRange(rowNum, 7).setValue(nextDetail);
  taskSheet.getRange(rowNum, 9).setValue(nowDate);
  taskSheet.getRange(rowNum, 10).setValue(nextStep);
  taskSheet.getRange(rowNum, 15).setValue(nextL2);

  // 2. Append to 決裁・ナレッジ履歴
  logSheet.appendRow([
    nowFull,
    logId,
    taskId,
    activeCauseKey,
    logType,
    'オーナー',
    '[' + summaryLabel + '] ' + (ownerMemo || 'オーナー専用画面よりワンクリック決裁'),
    instruction,
    logActiveFlag
  ]);

  return {
    logId: logId,
    taskId: taskId,
    choice: choice,
    summaryLabel: summaryLabel,
    nextStep: nextStep,
    instruction: instruction,
    decidedAt: nowFull
  };
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
