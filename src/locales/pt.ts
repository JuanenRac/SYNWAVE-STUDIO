// SYNWAVE-STUDIO - src/locales/pt.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// SYNWAVE - Studio texts, European Portuguese. GPL-3.0-or-later.
import type { Texts } from "./en";

export const pt: Texts = {
  dashboard: "Painel", broadcast: "Emissão", profiles: "Perfis", validation: "Validação", rf: "RF", analyzer: "Analisador",
  pa: "Amplificador", sync: "Sincronização", power: "Alimentação", network: "Rede", alarms: "Alarmes", maintenance: "Manutenção",
  security: "Segurança", pending: "Ainda por implementar", language: "Idioma",

  loginTitle: "Iniciar sessão", loginIntro: "Use um token do ficheiro de segurança do servidor.",
  serverTooOld: "Este servidor não sabe dizer de quem é o token. Atualize o SYNWAVE-SERVER.",
  token: "Token", remember: "Memorizar neste navegador",
  rememberHint: "Sem a marca, o token fica apenas em memória e desaparece ao fechar a página.",
  signIn: "Entrar", signingIn: "A entrar…", signOut: "Sair",

  connected: "Em direto", reconnecting: "Canal em direto fechado; consulta a cada 2 s", offline: "O servidor não responde",
  simulated: "Subsistema simulado: nada aqui é hardware real.", noTransmit: "Emissão inibida. Nenhuma ação aqui inicia a emissão.",
  transmitterState: "Transmissor", rfCondition: "Condição de RF", user: "Utilizador",
  roleNote: "Só se apresenta o que a sua função pode fazer; o servidor verifica cada ordem.", criticalAlarms: "Alarmes críticos",
  role_viewer: "Observador", role_operator: "Operador", role_engineer: "Engenheiro", role_service: "Assistência técnica",
  role_administrator: "Administrador",
  muteState: "Pedido de silenciamento", mute_REQUESTED: "Pedido, por confirmar", mute_CONFIRMED: "Confirmado por uma leitura", mute_UNCONFIRMED: "Não confirmado: a RF pode não estar silenciada",
  mute_NO_REPORT: "Sem indicação de confirmação do silenciamento", mute_UNKNOWN: "Desconhecido",
  muteRequest: "Pedir silêncio de RF", muteConfirm: "Pedir ao servidor que silencie a RF? Apenas silencia; nunca inicia a emissão.",
  muteSent: "Silêncio pedido. Verifique a condição de RF.", clearFault: "Limpar avaria",
  clearConfirm: "Limpar esta avaria retida? O servidor só o faz se a causa tiver desaparecido.",
  noConfigure: "A sua função não pode alterar a configuração.",

  tx_STOPPED: "Parado", tx_VALIDATING: "A validar", tx_PREPARING: "A preparar", tx_READY_MUTED: "Pronto, silenciado",
  tx_TX_ACTIVE: "A emitir", tx_STOPPING: "A parar", tx_FAULT_MUTED: "Silenciado por avaria", tx_RECOVERY_REQUIRED: "Requer recuperação",
  rf_MUTED: "Silenciada", rf_ACTIVE: "RF ativa", "rf_FAULT-MUTED": "Silenciada por avaria", rf_UNKNOWN: "Desconhecida",

  health: "Estado do subsistema", health_UNKNOWN: "Desconhecido", health_STARTING: "A arrancar", health_ONLINE: "Em linha",
  health_DEGRADED: "Degradado", health_WARNING: "Aviso", health_ERROR: "Erro", health_CRITICAL: "Crítico",
  health_MAINTENANCE: "Em manutenção", health_OFFLINE: "Fora de linha",
  generation: "Geração da configuração", blockers: "Condições de emissão não cumpridas", noBlockers: "Nenhuma comunicada",
  telemetry: "Telemetria", metric: "Medida", value: "Valor", quality: "Qualidade", age: "Idade",
  notFresh: "Sem notícias recentes do servidor: o que se vê é antigo ou desconhecido.",
  statusPanel: "Estado do transmissor", moreAlarms: "Mais alarmes ativos na área de Alarmes", readingsBad: "Não utilizável", lastTelemetry: "Última telemetria",
  noTelemetry: "Não foi recebida telemetria", telemetryOld: "A telemetria é antiga: não confie nestes valores.",
  q_VALID: "Válido", q_STALE: "Desatualizado", q_INVALID: "Inválido", q_UNAVAILABLE: "Indisponível", q_SENSOR_FAULT: "Avaria do sensor",
  q_OUT_OF_RANGE: "Fora da gama", q_SATURATED: "Saturado",

  activeAlarms: "Alarmes ativos", closedAlarms: "Alarmes encerrados", noAlarms: "Não há alarmes", latched: "Retido",
  acknowledge: "Reconhecer", acknowledgedBy: "Reconhecido por", since: "Desde", sev_INFO: "Informação", sev_WARNING: "Aviso",
  sev_ERROR: "Erro", sev_CRITICAL: "Crítico",
  events: "Eventos", noEvents: "Sem eventos desde o início desta sessão", eventsGap: "Podem faltar eventos nesta lista.",
  eventsNeedLive: "Os eventos chegam pelo canal em direto, que está fechado.",

  configTitle: "Transação de configuração",
  configIntro: "Uma transação concluída altera apenas parâmetros. Nunca arma nem emite.",
  currentSettings: "Definições em vigor", noSettings: "Nenhuma", newTransaction: "Nova transação", settingName: "Nome",
  settingType: "Tipo", type_number: "Número", type_text: "Texto", type_boolean: "Booleano", addRow: "Adicionar definição",
  removeRow: "Remover", create: "Criar",
  invalidSettings: "Os nomes começam por minúscula (letras, algarismos, _ e .), sem repetições; cada valor tem de corresponder ao tipo.",
  transaction: "Transação", state: "Estado", baseGeneration: "Geração de partida", targetGeneration: "Geração de destino",
  deadline: "Expira", report: "Relatório de validação", blockedBy: "A aplicação está bloqueada por",
  commitConfirm: "Aplicar esta alteração? Altera parâmetros e não emite.", confirm: "Confirmar", cancel: "Cancelar",

  cfg_CREATED: "Criada", cfg_STAGED: "Carregada", cfg_VALIDATED: "Validada", cfg_PREPARED: "Preparada", cfg_COMMITTED: "Aplicada",
  cfg_COMPLETE: "Concluída", cfg_REJECTED: "Rejeitada", cfg_ABORTED: "Anulada", cfg_EXPIRED: "Expirada",
  cfg_ROLLBACK_REQUIRED: "Requer reversão",
  step_stage: "Carregar", step_validate: "Validar", step_prepare: "Preparar", step_commit: "Aplicar", step_abort: "Anular",
  result_PASS: "Aprovada", result_WARNING: "Aviso", result_BLOCK: "Bloqueia", result_NOT_APPLICABLE: "Não aplicável",
  result_NOT_EVALUATED: "Não avaliada",
  guard_VALIDATED_AND_PREPARED: "Validada e preparada", guard_NOT_EXPIRED: "Não expirada", guard_SAME_BOOT: "Mesmo arranque do servidor",
  guard_BASE_GENERATION: "Assente na configuração em vigor", guard_TARGET_GENERATION: "Geração seguinte",
  guard_SAME_DIGEST: "Mesmo conteúdo", guard_MUTE_CONFIRMED: "Silêncio confirmado", guard_DISARMED: "Desarmado",
  guard_HARDWARE_COMPATIBLE: "Hardware compatível", guard_NO_LATCHED_FAULT: "Sem avarias retidas",

  err_INVALID_SCHEMA: "O servidor não aceitou o conteúdo do pedido.", err_PAYLOAD_TOO_LARGE: "O pedido é demasiado grande.",
  err_UNAUTHENTICATED: "O token não foi aceite.",
  err_PERMISSION_DENIED: "Recusado: a sua função não o pode fazer.",
  err_NOT_FOUND: "O servidor não o tem.", err_STALE_REVISION: "A configuração mudou entretanto. Comece de novo.",
  err_STALE_COMMAND: "Recusado pela hora. Verifique o relógio deste computador.", err_ID_CONFLICT: "Esse identificador já foi usado.",
  err_INVALID_STATE: "O estado atual não o permite.", err_INCOMPATIBLE_HARDWARE: "A validação não passou.",
  err_INTERLOCK_OPEN: "Não se cumpre uma condição de segurança.", err_RESOURCE_EXHAUSTED: "O servidor não aceita mais de momento.",
  err_RATE_LIMITED: "Demasiadas tentativas falhadas. Aguarde um minuto.", err_BUSY: "O subsistema não responde.",
  err_INTERNAL_FAULT: "Avaria interna do servidor.",
  err_NETWORK: "O servidor não responde. Não se sabe se a ordem foi aplicada; verifique o estado.",
};
