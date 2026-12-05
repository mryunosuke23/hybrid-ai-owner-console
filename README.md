# ハイブリッドAI組織｜オーナー専用コンソール

完全無料・サーバー不要（**GitHub Pages × Google Apps Script × Googleスプレッドシート**）で稼働する、責任者（オーナー）専用の3択決裁＆進捗監視プラットフォームです。

## セキュリティ設計（Publicリポジトリでも安全）
- 本リポジトリ内には **案件データ・スプレッドシートID・合言葉・GAS URL を一切含めません**。
- 初回アクセス時に「GAS WebアプリURL」と「合言葉（パスコード）」を入力し、GAS側の `PropertiesService` に保存された合言葉と一致したときのみ実データを返却します。

## 公開・連携手順（3ステップ）

### Step 1. GAS Webアプリをデプロイ
1. コピー版スプレッドシート（`AI自律型プロジェクト｜統括管理【QA・オーナー基盤検証コピー】`）を開く
2. 上部メニュー「**拡張機能 → Apps Script**」を開く
3. 本リポジトリの `gas/Code.gs` を全コピーして貼り付けて保存
4. スプレッドシートを再読み込み → メニュー「**🚀 オーナー基盤管理 → 初回パスコード（合言葉）を設定**」を実行
5. Apps Script画面の右上「**デプロイ → 新しいデプロイ**」：
   - 種類：**ウェブアプリ**
   - 次のユーザーとして実行：**自分**
   - アクセスできるユーザー：**全員**
6. 発行された `https://script.google.com/macros/s/.../exec` URLをコピー

### Step 2. GitHub Pagesで常時HTTPS公開
1. GitHubに `hybrid-ai-owner-console`（Public）リポジトリを作成し、このフォルダ一式をpush
2. リポジトリの **Settings → Pages** → Build and deployment：
   - Source：`Deploy from a branch`
   - Branch：`main` / `/ (root)` → **Save**
3. 1〜2分で `https://<ユーザー名>.github.io/hybrid-ai-owner-console/` が公開されます

### Step 3. 初回ログイン
公開URLを開き、Step 1の **GAS WebアプリURL** と **合言葉** を入力すると、実データ同期＆3択決裁が即稼働します。
