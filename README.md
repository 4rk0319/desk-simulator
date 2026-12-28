# デスク環境シミュレーター 3D

Three.js製の3D間取りシミュレーター。PCデスク・手書きデスク・作業椅子・リラックスチェア・スピーカー・モニター等の3Dモデルを、寸法（mm）ベースで配置できる。

## 使い方

- `index.html` をブラウザで開く。Three.jsはCDN（unpkg）から読み込むため、初回はネット接続が必要
- 左ドラッグで家具移動、右ドラッグで視点回転、ホイールでズーム
- Rキーで15°回転、Deleteで削除、矢印キーで10mm移動（Shiftで100mm）
- 真上／斜め／チェア視点の切り替えあり
- 前版／反転版プリセット、JSON書き出し／読み込み、localStorage自動保存

## GitHub Pagesで公開する

1. このフォルダの中身（`index.html` と `README.md`）をGitHubリポジトリに置く
2. リポジトリの Settings → Pages → Source を「Deploy from a branch」、Branch を `main` / `(root)` にする
3. 数分後、`https://<ユーザー名>.github.io/<リポジトリ名>/` で開ける

ビルド不要。
