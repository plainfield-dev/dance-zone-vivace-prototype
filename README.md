# Dance zone VIVACE — ホームページ刷新プロトタイプ

Studio AKASHI 見本サイト第1号として制作した、明石市・JR大久保駅徒歩2分の社交ダンス教室「Dance zone VIVACE」の1ページ型リニューアル試作サイトです。

- **公開ステージングURL（GitHub Pages）**: https://plainfield-dev.github.io/dance-zone-vivace-prototype/
- **本番ドメイン（`dancezonevivace.com`）**: 未変更（完全独立した試作リポジトリ）

## ファイル構成

```text
.
├── index.html          # セマンティックHTML5・SEOメタ・LocalBusiness JSON-LD・8セクション構成
├── css/
│   ├── reset.css       # モダンリセット＆アクセシビリティ基本設定
│   ├── tokens.css      # 白・黒・グレー・シルバーのモノクロ設計トークン・大きめ文字設計
│   ├── style.css       # レイアウト・コンポーネント
│   ├── animations.css  # Ken Burns・時間差フェードイン・見出し下線展開・ホバー/タップ演出・reduced-motion対応
│   └── responsive.css  # タブレット・スマホ（375px iPhone最適化・下部固定予約バー）
├── js/
│   └── main.js         # スムーススクロール・モバイルドロワー・スクロール表示・FAQアコーディオン
└── assets/
    └── images/         # 現行公式サイトより取得・Web最適化したスタジオ写真・ロゴ
```

## ページ構成

1. ファーストビュー（写真・コンセプトコピー「心踊る、まいにちを。」・代表三上哲史の実績・公式LINE予約導線）
2. 選ばれる理由（4つのポイント）
3. レッスンと料金（入会金・月会費無料、体験40分無料、入門・初心者・個人・グループ各料金）
4. 体験レッスンの流れ（3ステップ）
5. 先生紹介（三上哲史・ジャスミヤ）
6. よくある質問（現行公式サイトFAQをアコーディオン化）
7. アクセス（住所・JR大久保駅徒歩2分の道順・地図・ビル入口写真）
8. 予約案内（公式LINE `@dancezonevivace` 主導線＋電話番号併記）
