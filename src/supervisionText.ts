// =============================================================================
// SYNWAVE - src/supervisionText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// Words of the supervision of the two inputs, in the order of LANGUAGES.
import type { Language } from "./i18n";

const LANGUAGES: readonly Language[] = ["en", "es", "de", "fr", "it", "ja", "zh", "pt"];

const ROWS = [
  ["title", "Input supervision", "Supervisión de entradas", "Überwachung der Eingänge", "Surveillance des entrées", "Sorveglianza degli ingressi", "入力の監視", "输入监控", "Supervisão das entradas"],
  ["off", "No supervision file is set up on the server.", "El servidor no tiene configurado el fichero de supervisión.", "Auf dem Server ist keine Überwachungsdatei eingerichtet.", "Aucun fichier de surveillance n'est configuré sur le serveur.", "Sul server non è configurato il file di sorveglianza.", "サーバーに監視ファイルが設定されていません。", "服务器未设置监控文件。", "O servidor não tem o ficheiro de supervisão configurado."],
  ["unreadable", "The supervision report cannot be read.", "No se puede leer el informe de supervisión.", "Der Überwachungsbericht ist nicht lesbar.", "Le rapport de surveillance est illisible.", "Il rapporto di sorveglianza non è leggibile.", "監視レポートを読み取れません。", "无法读取监控报告。", "Não é possível ler o relatório de supervisão."],
  ["linkOk", "Up to date", "Al día", "Aktuell", "À jour", "Aggiornato", "最新", "最新", "Atualizado"],
  ["stale", "Not updated", "Sin actualizar", "Nicht aktualisiert", "Non mis à jour", "Non aggiornato", "更新されていません", "未更新", "Sem atualização"],
  ["onAir", "Source in use", "Fuente en uso", "Verwendete Quelle", "Source utilisée", "Sorgente in uso", "使用中のソース", "当前使用的来源", "Fonte em uso"],
  ["primary", "Primary", "Principal", "Haupteingang", "Principale", "Principale", "主系", "主路", "Principal"],
  ["backup", "Backup", "Respaldo", "Reserve", "Secours", "Riserva", "予備系", "备用", "Reserva"],
  ["silence", "Silence", "Silencio", "Stille", "Silence", "Silenzio", "無音", "静音", "Silêncio"],
  ["alarms", "Alarms", "Alarmas", "Alarme", "Alarmes", "Allarmi", "アラーム", "告警", "Alarmes"],
  ["changes", "Source changes", "Cambios de fuente", "Quellenwechsel", "Changements de source", "Cambi di sorgente", "ソース切替", "来源切换", "Mudanças de fonte"],
  ["sent", "Packets sent", "Paquetes enviados", "Gesendete Pakete", "Paquets envoyés", "Pacchetti inviati", "送信パケット", "已发送数据包", "Pacotes enviados"],
  ["outputErrors", "Output errors", "Errores de salida", "Ausgabefehler", "Erreurs de sortie", "Errori di uscita", "出力エラー", "输出错误", "Erros de saída"],
  ["clients", "TCP clients", "Clientes TCP", "TCP-Clients", "Clients TCP", "Client TCP", "TCPクライアント", "TCP 客户端", "Clientes TCP"],
  ["refusedClients", "TCP refused", "TCP rechazados", "Abgewiesene TCP", "TCP refusés", "TCP rifiutati", "拒否したTCP", "拒绝的 TCP", "TCP recusados"],
  ["healthy", "Healthy", "Correcta", "In Ordnung", "Correcte", "Regolare", "正常", "正常", "Correta"],
  ["faulty", "Faulty", "Con fallo", "Gestört", "En défaut", "Guasto", "異常", "故障", "Com falha"],
  ["unknown", "Unknown", "Sin determinar", "Unbekannt", "Indéterminée", "Sconosciuto", "不明", "未知", "Desconhecida"],
  ["closed", "Not open", "Sin abrir", "Nicht geöffnet", "Non ouverte", "Non aperto", "未接続", "未打开", "Não aberta"],
  ["connected", "Connected", "Conectada", "Verbunden", "Connectée", "Collegato", "接続中", "已连接", "Ligada"],
  ["disconnected", "Not connected", "Sin conexión", "Nicht verbunden", "Non connectée", "Non collegato", "切断", "未连接", "Sem ligação"],
  ["good", "Good frames", "Tramas buenas", "Gute Rahmen", "Trames correctes", "Trame valide", "正常フレーム", "正常帧", "Tramas boas"],
  ["damaged", "Damaged", "Dañadas", "Beschädigt", "Abîmées", "Danneggiate", "破損", "损坏", "Danificadas"],
  ["blank", "Blank", "En blanco", "Leer", "Vides", "Vuote", "空白", "空白", "Em branco"],
  ["lost", "Lost", "Perdidas", "Verloren", "Perdues", "Perse", "欠落", "丢失", "Perdidas"],
  ["duplicated", "Duplicated", "Duplicadas", "Doppelt", "En double", "Duplicate", "重複", "重复", "Duplicadas"],
  ["reordered", "Out of order", "Desordenadas", "Umsortiert", "Désordonnées", "Fuori ordine", "順序違い", "乱序", "Fora de ordem"],
  ["restarts", "Restarts", "Reinicios", "Neustarts", "Redémarrages", "Riavvii", "再起動", "重启", "Reinícios"],
  ["refused", "Refused", "Rechazadas", "Abgewiesen", "Refusées", "Rifiutate", "拒否", "拒绝", "Recusadas"],
  ["quiet", "Without data", "Sin datos", "Ohne Daten", "Sans données", "Senza dati", "無データ時間", "无数据时长", "Sem dados"],
] as const;

export type SupervisionKey = (typeof ROWS)[number][0];

export const SUPERVISION_TEXT = Object.fromEntries(
  LANGUAGES.map((language, at) => [language, Object.fromEntries(ROWS.map((row) => [row[0], row[at + 1]!]))]),
) as Record<Language, Record<SupervisionKey, string>>;
