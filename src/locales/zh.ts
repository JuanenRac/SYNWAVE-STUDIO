// SYNWAVE-STUDIO - src/locales/zh.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, Chinese. GPL-3.0-or-later.
import type { Texts } from "./en";

export const zh: Texts = {
  dashboard: "仪表板", broadcast: "播出", profiles: "配置档", validation: "验证", rf: "射频", analyzer: "分析仪",
  pa: "功率放大器", sync: "同步", power: "电源", network: "网络", alarms: "告警", maintenance: "维护",
  security: "安全", pending: "尚未实现", language: "语言",

  loginTitle: "登录", loginIntro: "使用服务器安全文件中的令牌。", token: "令牌",
  serverTooOld: "此服务器无法说明令牌属于谁。请更新 SYNWAVE-SERVER。",
  remember: "在此浏览器中记住我", rememberHint: "不勾选时，令牌只保存在内存中，关闭页面即消失。",
  signIn: "登录", signingIn: "正在登录…", signOut: "退出",

  connected: "实时", reconnecting: "实时通道已断开，每 2 秒查询一次", offline: "服务器没有响应",
  simulated: "这是模拟子系统，并非真实硬件。", noTransmit: "发射已禁止。这里的任何操作都不会开始发射。",
  transmitterState: "发射机", rfCondition: "射频状态", user: "用户", roleNote: "只提供你的角色可以执行的操作；每条命令都由服务器检查。", criticalAlarms: "严重告警",
  role_viewer: "查看者", role_operator: "操作员", role_engineer: "工程师", role_service: "维修人员", role_administrator: "管理员",
  muteState: "静音请求", mute_REQUESTED: "已请求，未确认", mute_CONFIRMED: "已由读数确认", mute_UNCONFIRMED: "未确认：射频可能未静音",
  mute_NO_REPORT: "未报告静音确认", mute_UNKNOWN: "未知",
  muteRequest: "请求射频静音", muteConfirm: "要求服务器将射频静音吗？这只会静音，绝不会开始发射。",
  muteSent: "已请求静音。请检查射频状态。", clearFault: "清除故障",
  clearConfirm: "清除这个锁存故障吗？只有原因消失后服务器才会清除。",
  noConfigure: "你的角色无权修改配置。",

  tx_STOPPED: "已停止", tx_VALIDATING: "验证中", tx_PREPARING: "准备中", tx_READY_MUTED: "就绪（静音）", tx_TX_ACTIVE: "发射中",
  tx_STOPPING: "停止中", tx_FAULT_MUTED: "因故障静音", tx_RECOVERY_REQUIRED: "需要恢复",
  rf_MUTED: "静音", rf_ACTIVE: "射频输出中", "rf_FAULT-MUTED": "因故障静音", rf_UNKNOWN: "未知",

  health: "子系统健康状态", health_UNKNOWN: "未知", health_STARTING: "启动中", health_ONLINE: "在线", health_DEGRADED: "性能下降",
  health_WARNING: "警告", health_ERROR: "错误", health_CRITICAL: "严重", health_MAINTENANCE: "维护中", health_OFFLINE: "离线",
  generation: "配置代次", blockers: "未满足的发射条件", noBlockers: "未报告",
  telemetry: "遥测", metric: "指标", value: "数值", quality: "质量", age: "时效",
  notFresh: "近期没有收到服务器消息：显示内容已过时或未知。",
  statusPanel: "发射机状态", moreAlarms: "更多活动告警请见“告警”区域", readingsBad: "不可用", lastTelemetry: "最近一次遥测",
  noTelemetry: "尚未收到遥测", telemetryOld: "遥测已过时：请勿依赖这些数值。",
  q_VALID: "有效", q_STALE: "过期", q_INVALID: "无效", q_UNAVAILABLE: "不可用", q_SENSOR_FAULT: "传感器故障",
  q_OUT_OF_RANGE: "超出范围", q_SATURATED: "饱和",

  activeAlarms: "活动告警", closedAlarms: "已结束告警", noAlarms: "没有告警", latched: "锁存",
  acknowledge: "确认告警", acknowledgedBy: "确认人", since: "开始时间", sev_INFO: "提示", sev_WARNING: "警告", sev_ERROR: "错误",
  sev_CRITICAL: "严重",
  events: "事件", noEvents: "本次会话开始后没有事件", eventsGap: "此列表可能缺少部分事件。",
  eventsNeedLive: "事件通过实时通道到达，该通道目前已断开。",

  configTitle: "配置事务", configIntro: "完成的事务只修改参数，绝不会布防或发射。",
  currentSettings: "当前生效设置", noSettings: "无", newTransaction: "新建事务", settingName: "名称", settingType: "类型",
  type_number: "数字", type_text: "文本", type_boolean: "布尔值", addRow: "添加设置", removeRow: "删除", create: "创建",
  invalidSettings: "名称以小写字母开头（字母、数字、_ 和 .），不得重复；每个值都要符合其类型。",
  transaction: "事务", state: "状态", baseGeneration: "基础代次", targetGeneration: "目标代次", deadline: "到期时间",
  report: "验证报告", blockedBy: "阻止提交的条件",
  commitConfirm: "提交此更改？它只修改参数，不会发射。", confirm: "确认", cancel: "取消",

  cfg_CREATED: "已创建", cfg_STAGED: "已暂存", cfg_VALIDATED: "已验证", cfg_PREPARED: "已准备", cfg_COMMITTED: "已提交",
  cfg_COMPLETE: "已完成", cfg_REJECTED: "已拒绝", cfg_ABORTED: "已中止", cfg_EXPIRED: "已过期", cfg_ROLLBACK_REQUIRED: "需要回滚",
  step_stage: "暂存", step_validate: "验证", step_prepare: "准备", step_commit: "提交", step_abort: "中止",
  result_PASS: "通过", result_WARNING: "警告", result_BLOCK: "阻止", result_NOT_APPLICABLE: "不适用", result_NOT_EVALUATED: "未评估",
  guard_VALIDATED_AND_PREPARED: "已验证并准备", guard_NOT_EXPIRED: "未过期", guard_SAME_BOOT: "服务器未重启",
  guard_BASE_GENERATION: "基于当前生效配置", guard_TARGET_GENERATION: "下一代次", guard_SAME_DIGEST: "内容一致",
  guard_MUTE_CONFIRMED: "静音已确认", guard_DISARMED: "已撤防", guard_HARDWARE_COMPATIBLE: "硬件兼容",
  guard_NO_LATCHED_FAULT: "没有锁存故障",

  err_INVALID_SCHEMA: "服务器未接受请求内容。", err_PAYLOAD_TOO_LARGE: "请求过大。", err_UNAUTHENTICATED: "令牌未被接受。",
  err_PERMISSION_DENIED: "已拒绝：你的角色无权执行。",
  err_NOT_FOUND: "服务器上没有该项。", err_STALE_REVISION: "配置在此期间已更改，请重新开始。",
  err_STALE_COMMAND: "因时间不符被拒绝。请检查本机时钟。", err_ID_CONFLICT: "该标识符已被使用。",
  err_INVALID_STATE: "当前状态不允许此操作。", err_INCOMPATIBLE_HARDWARE: "验证未通过。", err_INTERLOCK_OPEN: "某项安全条件不成立。",
  err_RESOURCE_EXHAUSTED: "服务器目前无法接受更多请求。", err_RATE_LIMITED: "失败次数过多，请等待一分钟。",
  err_BUSY: "子系统没有响应。", err_INTERNAL_FAULT: "服务器内部故障。",
  err_NETWORK: "服务器没有响应。无法确定命令是否已执行，请检查状态。",
};
