<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <a href="README_spa.md">Español</a> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <b>日本語</b> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**コンピューターから SYNWAVE を設定・操作する Web アプリケーションです。**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**現状の正直な説明:** このリポジトリは初期段階です。ベンチでは SYNWAVE-SERVER と同じ Raspberry Pi Compute Module 5 上で動作しています。無線部分はシミュレーションで、FPGA、RF 段、送信機はなく、何も送信されません。

---

## 📋 概要

| | |
|---|---|
| バージョン | `0.1.6` |
| 成熟度 | 動作する段階 |
| 技術構成 | React 19, TypeScript, Vite |
| 対象 | Web ブラウザー |
| ライセンス | GPL-3.0-or-later |
| テスト | 509 (`vitest`) |

## 📡 これは何か

コンピューターから SYNWAVE を設定・操作する Web アプリケーションです。

SYNWAVE は、外部増幅器向けの小信号 RF 出力を持つデジタル FM（87-108 MHz）と DAB（174-230 MHz）の送信機・励振器のプロジェクトです。数値は設計目標であり、実測値ではありません。

## 🧩 アーキテクチャ

<p align="center">
  <img src="images/architecture.svg" alt="アーキテクチャ" width="100%">
</p>

通信相手は SYNWAVE-SERVER のみです。単独で RF を有効にすることはできません。許可はサーバー側が判断し、最終的にはハードウェアが決めます。

### ダウンロードの確認

リリースのパッケージは Ed25519 で署名されています。公開鍵は [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) で、ダウンロードの確認手順は [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md)（英語）にあります。

## 🔧 現時点の内容

SYNWAVE-SERVER の草案 API を使う最初の Studio で、シミュレーションしたサブシステムで試しています。トークンまたはユーザー名とパスワード（任意のワンタイムコード）によるサインイン、ユーザーとロール、監査記録、サーバーのバックアップ、そして（ユーザーのロールで実行できる操作だけを表示）、テレメトリの品質と鮮度を示すダッシュボード、アラームの確認と保持された故障の解除、RF ミュートの要求、イベント、ガード付きの設定トランザクションを 8 言語で備えます。常時表示のヘッダーに送信機のステータスパネル（状態、RF 条件、測定値が古いと警告するテレメトリの要約、有効なアラーム）があり、RF ミュートの要求はいつでも押せます。契約テストにより、クライアントが使う全ルート、ボディ、エラーコードが SYNWAVE-CORE の契約と SYNWAVE-SDK の TypeScript クライアントに存在することを確認します。明色、暗色、高コントラストを含む 20 のテーマ（基本テーマはロゴの白、銀、赤、黒）があり、システムの設定に合わせることもできます。テーマで変わるのは色だけです。ステータスパネルは、ミュートが要求中、測定値で確認済み、未確認のどれかを示します。管理者向けには、保守の領域で GitHub または署名付きパッケージからのプログラム更新ができます（サーバー側では既定で無効です）。番組エリアには番組表、現在適用中の内容、今後の変更、手動の上書きがあります。状態パネルには時刻基準と「ローカルのみ」のロックも表示されます。更新は二度確認して予約でき、管理者はサーバーの情報、ログ、診断を閲覧でき、ヘルプエリアもあります。アナライザー画面は RF アナライザーが受信した内容を相対値（未校正）のレベルで表示し、アラーム画面はサーバーの通知チャンネルを表示します。メニューの残りはまだ空です。RF エリアでは模擬送信機のアームと送信開始を要求でき、停止はどのエリアからもできます。指令は模擬の監視装置にのみ送られ、サーバーで有効にしない限り無効で、確認が必要です。何も送信されません。起動方法は docs/USAGE.md にあります。 放送エリアでは DAB マルチプレックスを容量とともに編集してファイルに保存し、サーバーを設定すれば確認のうえシミュレーションの DAB チェーンサービスに適用でき、前の設定にも戻せます。PA と電源のエリアでは、現在はシミュレーションのリアルタイム測定値をメーター、グラフ、サーバーの履歴とともに表示します。FMとDABの画面はサーバーが報告する各チャンネルを表示し（レベル、MPXスペクトル、パイロット、RDS。アンサンブル、サービス、容量、ETI、EDI）、設定画面ではサーバーの一覧にあるすべての設定を検索・確認・取り消しつきで変更できます。値は現時点ではシミュレーションで、そのように表示されます。アナライザー画面にはライブのスペクトルとウォーターフォールもあり、ズーム、2 つのマーカー、一時停止、最大値保持、平均、バンド名、PNG と CSV の書き出しができます。見つかった信号の一覧と、解析器が提供する場合は DAB のコンスタレーションとインパルス応答も表示します。合成データでのみ試しています。

RDS 設定は利用者が選ぶ 4 段階（基本、中級、上級、すべて）で表示し、保存したプリセット、週間スケジュール、データソースを備えます。PA の画面では時刻ごとの出力レベルを、同じく 4 段階で設定します。放送の画面ではインターネットラジオ局の多重（サービス、サブチャンネル、出力、機能。それぞれにスイッチ）を編集します。いずれも受信機や送信機では試していません。Studio は DAB チェーンとインターネットラジオ局のネットワーク設定も適用でき、局の音声を外部エンコーダーから受け取ることもできます。Analyzer の画面はスペクトルをマスクと重ねて表示し、識別した送信機を一覧にし、警報を出す限界値を設定します。「全出力」ページでは 8 つの FM 出力と 4 つの DAB 出力を表示し、個別に切り替えます（サーバーはシミュレーション）。

## 📸 スクリーンショット

シミュレートされたサブシステムを持つ SYNWAVE-SERVER に接続して実行中の Studio から撮影したものです。表示される値はすべてシミュレーションであり、ハードウェアの測定値ではありません。`tools/screenshots.mjs`（ワークフロー `Screenshots`）で撮り直せます。

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="トークンによるサインイン" width="80%">
  <br>
  <sub>トークンによるサインイン</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="ダッシュボード：送信機の状態とテレメトリ（シミュレーション）" width="90%">
  <br>
  <sub>ダッシュボード：送信機の状態とテレメトリ（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="オーディオプロセッサー：入力と出力のメーター、試聴、すべての処理段（模擬信号）" width="90%">
  <br>
  <sub>オーディオプロセッサー：入力と出力のメーター、試聴、すべての処理段（模擬信号）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="番組表：架空の番組の1週間" width="90%">
  <br>
  <sub>番組表：架空の番組の1週間</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="RF アナライザーのライブスペクトルとウォーターフォール（模擬信号、レベルは未校正）" width="90%">
  <br>
  <sub>RF アナライザーのライブスペクトルとウォーターフォール（模擬信号、レベルは未校正）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="模擬障害のダッシュボード：アラームと障害による RF ミュート" width="90%">
  <br>
  <sub>模擬障害のダッシュボード：アラームと障害による RF ミュート</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="アラームとイベント（シミュレーション）" width="90%">
  <br>
  <sub>アラームとイベント（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="確認を求める RF ミュート要求" width="90%">
  <br>
  <sub>確認を求める RF ミュート要求</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="DAB+ マルチプレックスの配信局：容量、レベルメーター、各カードのエンコーダー（テストトーン、ソフトウェアのみ）" width="90%">
  <br>
  <sub>DAB+ マルチプレックスの配信局：容量、レベルメーター、各カードのエンコーダー（テストトーン、ソフトウェアのみ）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="局の編集：エンコーダーの選択と対応するオプション" width="70%">
  <br>
  <sub>局の編集：エンコーダーの選択と対応するオプション</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="狭い画面の配信局" width="40%">
  <br>
  <sub>狭い画面の配信局</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="コミット前の設定トランザクション" width="90%">
  <br>
  <sub>コミット前の設定トランザクション</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="完了した設定トランザクション" width="90%">
  <br>
  <sub>完了した設定トランザクション</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="DAB マルチプレックスの編集：サブチャンネル、サービス、容量" width="90%">
  <br>
  <sub>DAB マルチプレックスの編集：サブチャンネル、サービス、容量</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="FM画面：レベル、MPXスペクトル、パイロット、RDS（シミュレーション）" width="90%">
  <br>
  <sub>FM画面：レベル、MPXスペクトル、パイロット、RDS（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="DAB画面：アンサンブル、サービス、容量、ETI、EDI（シミュレーション）" width="90%">
  <br>
  <sub>DAB画面：アンサンブル、サービス、容量、ETI、EDI（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="サーバーの一覧から作られる設定画面（検索つき）" width="90%">
  <br>
  <sub>サーバーの一覧から作られる設定画面（検索つき）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="設定の「サーバー」タブ（管理者）：セッション時間を含むサーバーの設定項目" width="90%">
  <br>
  <sub>設定の「サーバー」タブ（管理者）：セッション時間を含むサーバーの設定項目</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="検証：サーバーの事前チェックを条件ごとに表示（シミュレーション）" width="90%">
  <br>
  <sub>検証：サーバーの事前チェックを条件ごとに表示（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="同期：時刻基準と、基準なしで残る時間（シミュレーション）" width="90%">
  <br>
  <sub>同期：時刻基準と、基準なしで残る時間（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="ネットワーク：端末の検出とペアリング、局サービス、EDI の送信先" width="90%">
  <br>
  <sub>ネットワーク：端末の検出とペアリング、局サービス、EDI の送信先</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="バージョン情報：バージョン、サービス、リンク" width="90%">
  <br>
  <sub>バージョン情報：バージョン、サービス、リンク</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="パワーアンプの画面：電力、定在波比、温度、ファン（シミュレーション）" width="90%">
  <br>
  <sub>パワーアンプの画面：電力、定在波比、温度、ファン（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="電源の画面：電圧、電流、消費電力（シミュレーション）" width="90%">
  <br>
  <sub>電源の画面：電圧、電流、消費電力（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="狭い画面のダッシュボード（シミュレーション）" width="40%">
  <br>
  <sub>狭い画面のダッシュボード（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="ユーザー名とパスワードによるサインイン" width="80%">
  <br>
  <sub>ユーザー名とパスワードによるサインイン</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="セキュリティ：自分のアカウント、ロール付きのユーザー、監査記録（時刻は隠しています）" width="90%">
  <br>
  <sub>セキュリティ：自分のアカウント、ロール付きのユーザー、監査記録（時刻は隠しています）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="二段階認証の有効化（QR コードと秘密鍵は隠しています）" width="90%">
  <br>
  <sub>二段階認証の有効化（QR コードと秘密鍵は隠しています）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="一度だけ表示される復旧コード（ここでは隠しています）" width="90%">
  <br>
  <sub>一度だけ表示される復旧コード（ここでは隠しています）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="メンテナンス：検証済みで待機中の署名付きパッケージ（撮影用に作成、更新はシミュレーション）とバックアップ" width="90%">
  <br>
  <sub>メンテナンス：検証済みで待機中の署名付きパッケージ（撮影用に作成、更新はシミュレーション）とバックアップ</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="ブランドのライトテーマのダッシュボード（シミュレーション）" width="90%">
  <br>
  <sub>ブランドのライトテーマのダッシュボード（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Midnight テーマのダッシュボード（シミュレーション）" width="90%">
  <br>
  <sub>Midnight テーマのダッシュボード（シミュレーション）</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="ダークのハイコントラストテーマのダッシュボード（シミュレーション）" width="90%">
  <br>
  <sub>ダークのハイコントラストテーマのダッシュボード（シミュレーション）</sub>
</p>

## 📊 プロジェクトの状況

| 項目 | 状態 |
|---|---|
| 構成、テスト、CI | 🟡 |
| 機能 | 🟡 |
| 実機での検証 | 🟡 |

🟡 着手済み、💡 予定、🔴 未実施。

## 📂 リポジトリ構成

```text
SYNWAVE-STUDIO/
├── .github/
│       # ワークフローとテンプレート
├── docs/
│       # ドキュメントと図の元データ
├── images/
│       # バナー、アイコン、図
├── public/
│       # 静的ファイル
├── src/
│       # ソースコード
├── tools/
│       # ツールと検証スクリプト
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # この文書の 8 言語版
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # 貢献、行動規範、セキュリティ、サポート
├── .gitattributes, .gitignore
│       # Git の設定
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # ビルド設定
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # ビルド・テスト・実行用スクリプト
├── CHANGELOG.md
│       # 変更履歴
├── index.html
│       # エントリーページ
├── LICENSE
│       # ライセンス本文
└── synwave.project.json
        # プロジェクトマニフェスト
```

<p align="center">
  <img src="images/repository-structure.svg" alt="リポジトリ構成" width="100%">
</p>

## 🚀 はじめに

リポジトリを検査してから、ビルドとテストを行います。ビルドは GitHub Actions でも実行されます。

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ 安全

既定では何も送信しません。アームは設定とは別の操作で、独立したハードウェアの RF 禁止が最終決定権を持ちます。古い値や欠けた値は不明であり、正常とは扱いません。多くの国で送信には免許が必要です。

## 🔗 関連リポジトリ

**SYNWAVE** は独立したリポジトリで構成されています。それぞれに固有のバージョン、テスト、README があります。全体は次のとおりです。

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - SYNWAVE の共通モデル。他のリポジトリが土台にする契約と定義です。
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - SYNWAVE の公開ドキュメントと、ブランド画像と全リポジトリの README を生成するツールです。
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - SYNWAVE のサーバー。API、状態、オーケストレーションについてクライアントが接続する唯一の窓口です。
* **SYNWAVE-STUDIO** (このリポジトリ) - コンピューターから SYNWAVE を設定・操作する Web アプリケーションです。
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - ESP32-P4 タッチディスプレイ上の、装置のローカル操作卓です。
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - 作業台や壁に置く独立型の操作パネルです。10.1 インチの ESP32-P4 タッチスクリーンが単独で動作し、Ethernet または Wi-Fi でサーバーに接続します。
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - スマートフォンやタブレットから SYNWAVE を監視・操作する Android アプリです。
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - SYNWAVE を監視・操作する iPhone アプリです。Android 版を移植したものです。
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - 手首でアラートと簡単な状態を確認する Wear OS アプリです。
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - メディアの取り込み。符号化の前段となる入力、バッファ、リサンプリング、メタデータを担当します。
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - プロジェクトで独自開発する SYNWAVE の符号化エンジンです。
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - 放送方式ごとの多重化を担当します。対象は FM と DAB です。
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - 放送サービスの編成と調整。プロファイル、継続性、切り替えを扱います。
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - サービスとハードウェアの境界。抽象化、ドライバー、監視を担当します。
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - FPGA 設計。信号経路のリアルタイム部分とハードウェア保護を担当します。
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - RF 制御。プロファイル、送信許可、校正データ、テレメトリを扱います。
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - 出力信号から結合して取り出したサンプルの取得と測定を担当します。
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - キャリア基板の設計ファイル。変換器、クロック、小信号 RF、インターロックを含みます。
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - FM と DAB を分けた電力増幅段と、そのフィルター・冷却の設計です。
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - 電源、直流配電、保護、電源投入順序の設計です。
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - モジュール内のコントローラー用ファームウェアです。増幅段、電源、補助監視を対象とします。
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - 演算モジュール用の Linux イメージ。サービス、更新、復旧を含みます。
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - 配布まわり。パッケージ化、署名、構成部品一覧、展開、切り戻しを担当します。
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - 開発ツール。検証、診断、ログ解析、実験室向けの補助を提供します。
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - エコシステム全体向けのシミュレーター、適合性テストベクトル、試験ベンチです。
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - SYNWAVE の公開 API を使うプログラム向けのクライアントライブラリです。
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - コンピューター上の SYNWAVE リポジトリを、コマンドラインまたは 8 言語のウィンドウから、1 プロジェクトずつ検出・インストール・更新します。

## 👤 作者

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 ライセンス

詳細は [LICENSE](LICENSE) (GPL-3.0-or-later).
