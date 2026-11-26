# タイムタスク (time-task)

時間で管理するタスクツール。jakubkrehel/skills (better-ui / better-motion / better-typography / better-layout) の考え方を取り入れて設計。

- タスク追加: 日付・開始時刻・所要時間（15〜120分）・優先度・カテゴリ
- タイムライン: 開始時刻順に「09:00 〜 09:25 ・ 25分」と表示、時刻は tabular-nums
- 集中タイマー: 15 / 25 / 45分のポモドーロ、終了で自動停止
- タスク別タイマー: 再生/停止で実際にかかった時間を記録
- 統計: 表示中の日の予定時間・完了数・集中した時間
- 検索、ダークモード、localStorage 自動保存
- モーション: 出現は 180ms / 8px、ボタンのプレスは scale(0.96)、prefers-reduced-motion 対応

## 開発
```bash
npm install
npm run dev
```
