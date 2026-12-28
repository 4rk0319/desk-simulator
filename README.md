# デスク環境シミュレーター 3D

Three.js製の3D間取りシミュレーター。PCデスク・手書きデスク・作業椅子・リラックスチェア・スピーカー・モニター等の3Dモデルを、寸法（mm）ベースで配置できる。

公開URL: https://4rk0319.github.io/desk-simulator/

## 使い方

- 左ドラッグで家具移動、右ドラッグで視点回転、ホイールでズーム
- Rキーで15°回転、Deleteで削除、矢印キーで10mm移動（Shiftで100mm）
- 真上／斜め／チェア視点の切り替えあり
- 前版／反転版プリセット、JSON書き出し／読み込み、localStorage自動保存
- 照明切り替え（昼／夕方／夜・間接照明）、50mmスナップ、元に戻す／やり直す（Ctrl+Z / Ctrl+Y）、家具の重なり警告
- ローカルで開く場合は静的サーバー経由が必要（ESモジュールのため `file://` では動かない）。例: `python3 -m http.server`

## 構成

| ファイル | 役割 |
|---|---|
| `index.html` | 骨格とimportmap |
| `css/style.css` | スタイル |
| `js/main.js` | エントリポイント、UI配線、操作 |
| `js/types.js` | 家具タイプ定義（寸法・色） |
| `js/builders.js` | 家具ごとの3Dモデル生成 |
| `js/scene.js` | シーン・部屋・視点 |
| `js/state.js` | 状態管理、プリセット、保存 |
| `js/materials.js` | 共有マテリアル |
| `js/textures.js` | 手続き生成テクスチャ（木目・布・ラグ・画面） |

家具タイプを増やすときは `js/types.js` に定義を足し、`js/builders.js` で `registerBuilder("type", fn)` を呼ぶ。追加メニューはタイプ定義から自動生成される。照明プリセットは `js/scene.js` の `LIGHTING` に1エントリ足す（昼／夕方／夜・間接照明）。

## GitHub Pages

Settings → Pages → Source を「Deploy from a branch」、Branch を `main` / `(root)`。ビルド不要。Three.jsはCDN（unpkg）から読み込む。
