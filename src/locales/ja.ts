// SYNWAVE-STUDIO - src/locales/ja.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, Japanese. GPL-3.0-or-later.
import type { Texts } from "./en";

export const ja: Texts = {
  dashboard: "ダッシュボード", broadcast: "放送", profiles: "プロファイル", validation: "検証", rf: "RF", analyzer: "アナライザー",
  pa: "電力増幅器", sync: "同期", power: "電源", network: "ネットワーク", alarms: "アラーム", maintenance: "保守",
  security: "セキュリティ", pending: "まだ実装されていません", language: "言語",

  loginTitle: "サインイン", loginIntro: "サーバーのセキュリティファイルにあるトークンを使います。",
  serverTooOld: "このサーバーはトークンの持ち主を答えられません。SYNWAVE-SERVER を更新してください。",
  token: "トークン", remember: "このブラウザーに記憶する",
  rememberHint: "チェックしなければトークンはメモリーにのみ保持され、ページを閉じると消えます。",
  signIn: "サインイン", signingIn: "サインイン中…", signOut: "サインアウト",

  connected: "ライブ", reconnecting: "ライブ接続が切れています。2 秒ごとに問い合わせます", offline: "サーバーから応答がありません",
  simulated: "シミュレーションしたサブシステムです。実際のハードウェアではありません。",
  noTransmit: "送信は禁止されています。ここでの操作で送信が始まることはありません。",
  transmitterState: "送信機", rfCondition: "RF の状態", user: "ユーザー", roleNote: "ロールで実行できる操作だけを表示します。命令はすべてサーバーが確認します。",
  criticalAlarms: "重大アラーム",
  role_viewer: "閲覧者", role_operator: "オペレーター", role_engineer: "エンジニア", role_service: "保守担当", role_administrator: "管理者",
  muteState: "ミュート要求", mute_REQUESTED: "要求中・未確認", mute_CONFIRMED: "測定値で確認済み", mute_UNCONFIRMED: "未確認：RFがミュートされていない可能性があります",
  mute_NO_REPORT: "ミュート確認の報告なし", mute_UNKNOWN: "不明",
  muteRequest: "RF ミュートを要求", muteConfirm: "サーバーに RF のミュートを要求しますか。ミュートするだけで、送信が始まることはありません。",
  muteSent: "ミュートを要求しました。RF の状態を確認してください。", clearFault: "故障を解除",
  clearConfirm: "保持されたこの故障を解除しますか。原因がなくなっている場合にのみ、サーバーが解除します。",
  noConfigure: "このロールでは設定を変更できません。",

  tx_STOPPED: "停止", tx_VALIDATING: "検証中", tx_PREPARING: "準備中", tx_READY_MUTED: "準備完了（ミュート）", tx_TX_ACTIVE: "送信中",
  tx_STOPPING: "停止処理中", tx_FAULT_MUTED: "故障によりミュート", tx_RECOVERY_REQUIRED: "復旧が必要",
  rf_MUTED: "ミュート", rf_ACTIVE: "RF 出力中", "rf_FAULT-MUTED": "故障によりミュート", rf_UNKNOWN: "不明",

  health: "サブシステムの状態", health_UNKNOWN: "不明", health_STARTING: "起動中", health_ONLINE: "オンライン", health_DEGRADED: "性能低下",
  health_WARNING: "警告", health_ERROR: "エラー", health_CRITICAL: "重大", health_MAINTENANCE: "保守中", health_OFFLINE: "オフライン",
  generation: "設定の世代", blockers: "満たされていない送信条件", noBlockers: "報告なし",
  telemetry: "テレメトリ", metric: "測定項目", value: "値", quality: "品質", age: "経過時間",
  notFresh: "サーバーから最新の情報がありません。表示は古いか不明です。",
  statusPanel: "送信機の状態", moreAlarms: "アラームの領域にさらに有効なアラームがあります", readingsBad: "使用不可", lastTelemetry: "最後のテレメトリ",
  noTelemetry: "テレメトリを受信していません", telemetryOld: "テレメトリが古くなっています。これらの値を信用しないでください。",
  q_VALID: "有効", q_STALE: "期限切れ", q_INVALID: "無効", q_UNAVAILABLE: "利用不可", q_SENSOR_FAULT: "センサー故障",
  q_OUT_OF_RANGE: "範囲外", q_SATURATED: "飽和",

  activeAlarms: "発生中のアラーム", closedAlarms: "終了したアラーム", noAlarms: "アラームはありません", latched: "保持",
  acknowledge: "確認する", acknowledgedBy: "確認者", since: "発生時刻", sev_INFO: "情報", sev_WARNING: "警告", sev_ERROR: "エラー",
  sev_CRITICAL: "重大",
  events: "イベント", noEvents: "このセッションの開始後、イベントはありません", eventsGap: "この一覧にはイベントの欠落があり得ます。",
  eventsNeedLive: "イベントはライブ接続で届きますが、現在は切れています。",

  configTitle: "設定トランザクション", configIntro: "完了したトランザクションはパラメーターを変えるだけです。アーム状態にも送信にもしません。",
  currentSettings: "有効な設定", noSettings: "なし", newTransaction: "新しいトランザクション", settingName: "名前", settingType: "型",
  type_number: "数値", type_text: "文字列", type_boolean: "真偽値", addRow: "設定を追加", removeRow: "削除", create: "作成",
  invalidSettings: "名前は小文字で始め（英字、数字、_ と .）、重複不可です。値は型に合わせてください。",
  transaction: "トランザクション", state: "状態", baseGeneration: "基準の世代", targetGeneration: "適用後の世代", deadline: "期限",
  report: "検証結果", blockedBy: "適用を止めている条件",
  commitConfirm: "この変更を適用しますか。パラメーターを変えるだけで送信はしません。", confirm: "確定", cancel: "取り消し",

  cfg_CREATED: "作成済み", cfg_STAGED: "登録済み", cfg_VALIDATED: "検証済み", cfg_PREPARED: "準備済み", cfg_COMMITTED: "適用済み",
  cfg_COMPLETE: "完了", cfg_REJECTED: "却下", cfg_ABORTED: "中止", cfg_EXPIRED: "期限切れ", cfg_ROLLBACK_REQUIRED: "巻き戻しが必要",
  step_stage: "登録", step_validate: "検証", step_prepare: "準備", step_commit: "適用", step_abort: "中止",
  result_PASS: "合格", result_WARNING: "警告", result_BLOCK: "阻止", result_NOT_APPLICABLE: "対象外", result_NOT_EVALUATED: "未評価",
  guard_VALIDATED_AND_PREPARED: "検証と準備が完了", guard_NOT_EXPIRED: "期限内", guard_SAME_BOOT: "サーバーが再起動していない",
  guard_BASE_GENERATION: "有効な設定を基にしている", guard_TARGET_GENERATION: "次の世代", guard_SAME_DIGEST: "内容が同じ",
  guard_MUTE_CONFIRMED: "ミュートを確認", guard_DISARMED: "アーム解除", guard_HARDWARE_COMPATIBLE: "ハードウェアが適合",
  guard_NO_LATCHED_FAULT: "保持された故障がない",

  err_INVALID_SCHEMA: "サーバーは要求の内容を受け付けませんでした。", err_PAYLOAD_TOO_LARGE: "要求が大きすぎます。",
  err_UNAUTHENTICATED: "トークンが受け付けられませんでした。",
  err_PERMISSION_DENIED: "拒否されました。ロールに権限がありません。",
  err_NOT_FOUND: "サーバーにありません。", err_STALE_REVISION: "その間に設定が変わりました。やり直してください。",
  err_STALE_COMMAND: "時刻が原因で拒否されました。このコンピューターの時計を確認してください。",
  err_ID_CONFLICT: "その識別子はすでに使われています。", err_INVALID_STATE: "現在の状態ではできません。",
  err_INCOMPATIBLE_HARDWARE: "検証に合格しませんでした。", err_INTERLOCK_OPEN: "安全条件が満たされていません。",
  err_RESOURCE_EXHAUSTED: "サーバーは今これ以上受け付けられません。", err_RATE_LIMITED: "失敗が多すぎます。1 分待ってください。",
  err_BUSY: "サブシステムが応答しません。", err_INTERNAL_FAULT: "サーバーの内部エラーです。",
  err_NETWORK: "サーバーから応答がありません。命令が適用されたか不明です。状態を確認してください。",
};
