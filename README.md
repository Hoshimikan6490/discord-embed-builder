# Discord Embed Builder

Discord の Embed を作成するための Vite + React アプリです。Cloudflare Workers の静的アセットとして配信できます。

## 開発

```sh
npm install
npm run dev
```

## Cloudflare Workers の GitHub 連携

Cloudflare Dashboard で Workers & Pages から Worker を作成し、GitHub リポジトリを接続します。ビルド設定は次の通りです。

- **Build command:** `npm run build`
- **Deploy command:** `npm run deploy`（`wrangler deploy` を実行）
- **Root directory:** リポジトリのルート

`wrangler.jsonc` の Worker 名 `discord-embed-builder` と、Dashboard 上の Worker 名を一致させてください。接続したブランチへの push ごとに Cloudflare がビルドしてデプロイします。
