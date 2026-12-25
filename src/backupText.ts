// =============================================================================
// SYNWAVE - src/backupText.ts
// Copyright (C) 2026 JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
// GPL-3.0-or-later - see LICENSE
// =============================================================================
// What the server says about a backup file and about a restore.
import type { Language } from "./i18n";

export interface BackupTexts {
  check: string;
  /** {0} users, {1} entries of the audit, {2} settings of the server. */
  checked: string;
  restored: string;
  restartPending: string;
  leftOut: string;
}

export const BACKUP_TEXT: Record<Language, BackupTexts> = {
  en: {
    check: "Check the file", checked: "The file is good: {0} users, {1} audit entries, {2} server settings. Nothing was changed.",
    restored: "The backup was restored.", restartPending: "Some restored server settings wait for a restart of the server.",
    leftOut: "Server settings this computer could not take: {0}",
  },
  es: {
    check: "Comprobar el fichero", checked: "El fichero está bien: {0} usuarios, {1} anotaciones de auditoría, {2} ajustes del servidor. No se ha cambiado nada.",
    restored: "Se restauró la copia.", restartPending: "Algunos ajustes del servidor restaurados esperan a que se reinicie.",
    leftOut: "Ajustes del servidor que este equipo no ha podido tomar: {0}",
  },
  de: {
    check: "Datei prüfen", checked: "Die Datei ist in Ordnung: {0} Benutzer, {1} Prüfprotokolleinträge, {2} Servereinstellungen. Nichts wurde geändert.",
    restored: "Die Sicherung wurde wiederhergestellt.", restartPending: "Einige wiederhergestellte Servereinstellungen warten auf einen Neustart.",
    leftOut: "Servereinstellungen, die dieser Rechner nicht übernehmen konnte: {0}",
  },
  fr: {
    check: "Vérifier le fichier", checked: "Le fichier est bon : {0} utilisateurs, {1} entrées d'audit, {2} réglages du serveur. Rien n'a été changé.",
    restored: "La sauvegarde a été restaurée.", restartPending: "Des réglages du serveur restaurés attendent un redémarrage.",
    leftOut: "Réglages du serveur que cette machine n'a pas pu reprendre : {0}",
  },
  it: {
    check: "Controlla il file", checked: "Il file è a posto: {0} utenti, {1} voci di audit, {2} impostazioni del server. Non è stato cambiato nulla.",
    restored: "La copia è stata ripristinata.", restartPending: "Alcune impostazioni del server ripristinate attendono un riavvio.",
    leftOut: "Impostazioni del server che questo computer non ha potuto accettare: {0}",
  },
  ja: {
    check: "ファイルを確認", checked: "ファイルは正常です: ユーザー {0} 件、監査記録 {1} 件、サーバー設定 {2} 件。何も変更していません。",
    restored: "バックアップを復元しました。", restartPending: "復元したサーバー設定の一部は再起動後に有効になります。",
    leftOut: "このコンピューターで適用できなかったサーバー設定: {0}",
  },
  zh: {
    check: "检查文件", checked: "文件完好：{0} 个用户、{1} 条审计记录、{2} 项服务器设置。未做任何更改。",
    restored: "备份已恢复。", restartPending: "部分恢复的服务器设置需重启服务器后生效。",
    leftOut: "本机无法采用的服务器设置：{0}",
  },
  pt: {
    check: "Verificar o ficheiro", checked: "O ficheiro está bom: {0} utilizadores, {1} registos de auditoria, {2} definições do servidor. Nada foi alterado.",
    restored: "A cópia de segurança foi reposta.", restartPending: "Algumas definições repostas aguardam o reinício do servidor.",
    leftOut: "Definições do servidor que este computador não pôde aceitar: {0}",
  },
};
