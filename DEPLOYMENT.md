# GitHub Pagesの公開と更新

## 専用リポジトリ

- リポジトリ: [buenanoticia/huayu-daily](https://github.com/buenanoticia/huayu-daily)（public）
- 公開元ブランチ: `main`
- 公開元フォルダ: `/(root)`
- 公開状態: **公開済み・配信確認済み（2026年12月3日）**
- 公開URL: <https://buenanoticia.github.io/huayu-daily/>

このリポジトリのルートにある`index.html`から起動する静的Webアプリです。初回の[Pages公開処理](https://github.com/buenanoticia/huayu-daily/actions/runs/46989927340)が成功し、HTTPSの公開サイトでトップ画面・全6冊のコース一覧・読解問題の表示と判定を確認しました。公開サイト由来のブラウザエラーは確認されませんでした。

## GitHub Pagesの設定

1. このリポジトリの **Settings → Pages → Build and deployment** を開きます。
2. Sourceを **Deploy from a branch** にします。
3. Branchを **main**、フォルダを **/(root)** にして保存します。
4. GitHubの公開処理が成功したら、Pages設定画面に表示された実際のURLを開きます。
5. 初期画面、全61課の一覧、4技能の画面と記録の保存を確認し、READMEとこの文書に公開URL・確認済みの状態を記録します。

`.nojekyll`を含めて保存します。アセットは相対パスなので、URLにリポジトリ名が入るプロジェクトサイトでも利用できます。通常の更新は`main`へ反映します。

ビルドは必須ではありません。`npm run build`は、別の静的ホスティングにも使える配信用の`dist/`を作成します。上記のPages設定ではリポジトリのルートを公開するため、`dist/`のコミットは不要です。

GitHub公式手順: <https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site>

## 公開する内容

公開するのはアプリのソース、独自に作成した補助問題、テスト、ビルドスクリプト、利用説明です。

原教材のPDF・音声ZIP、個人のGoogle DriveフォルダID、教材抽出用の調査ファイル、利用者の学習履歴・作文・録音は含みません。個人のDrive URLは、利用者がアプリの設定で入力した場合に、そのブラウザに保存されます。

## 確認コマンド

リポジトリのルートで実行します。

```bash
node --test tests/*.test.mjs
npm run build
```

既存の自動テストは33件です。教材の構成、学習記録、取り込み、音声再生・録音の非同期処理などを確認します。元の作成時には、ブラウザで読解・書き取り・語順並べ替え・作文保存と再読み込み・発話の自己チェック・復習カードを確認しています。

実機のマイクと、端末固有の中国語音声の有無・品質は、利用する端末で確認してください。
