"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, CheckCircle2, Circle, Clock3, Flag, Hourglass, ListTodo, Moon, Pause, Pencil, Play, Plus, RotateCcw, Search, Sparkles, Sun, Timer, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
type Priority = "high" | "medium" | "low";
type Task = { id: string; title: string; date: string; start: string; durationMin: number; priority: Priority; category: string; done: boolean; actualSec: number; createdAt: number };
const priorityLabel: Record<Priority, string> = { high: "高", medium: "中", low: "低" };
const priorityVariant: Record<Priority, "destructive" | "default" | "secondary"> = { high: "destructive", medium: "default", low: "secondary" };
const categories = ["勉強", "学校", "開発", "家事", "休憩", "その他"];
const durations = [15, 25, 30, 45, 60, 90, 120];
function todayStr() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
function endTime(start: string, min: number) { if (!start) return ""; const [h, m] = start.split(":").map(Number); const t = h * 60 + m + min; return `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`; }
function fmtMin(min: number) { return min >= 60 ? `${Math.floor(min / 60)}時間${min % 60 ? `${min % 60}分` : ""}` : `${min}分`; }
function fmtSec(s: number) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}` : `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; }
const seed: Task[] = [
  { id: "1", title: "朝の復習をする", date: todayStr(), start: "07:30", durationMin: 25, priority: "high", category: "勉強", done: false, actualSec: 0, createdAt: 1 },
  { id: "2", title: "タスクと時間を整理する", date: todayStr(), start: "09:00", durationMin: 15, priority: "medium", category: "その他", done: true, actualSec: 780, createdAt: 2 },
  { id: "3", title: "集中して取り組む", date: todayStr(), start: "16:00", durationMin: 45, priority: "medium", category: "開発", done: false, actualSec: 0, createdAt: 3 },
];
export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(seed);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(todayStr());
  const [viewDate, setViewDate] = useState(todayStr());
  const [start, setStart] = useState("09:00");
  const [durationMin, setDurationMin] = useState(25);
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("勉強");
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [runningId, setRunningId] = useState<string | null>(null);
  const [, setTick] = useState(0);
  const runStart = useRef<{ id: string; at: number } | null>(null);
  const [focusMin, setFocusMin] = useState(25);
  const [focusLeft, setFocusLeft] = useState(25 * 60);
  const [focusOn, setFocusOn] = useState(false);
  useEffect(() => { try { const raw = localStorage.getItem("time-task-v1"); if (raw) setTasks(JSON.parse(raw)); if (localStorage.getItem("time-task-dark") === "1") setDark(true); } catch {} setLoaded(true); }, []);
  useEffect(() => { if (loaded) localStorage.setItem("time-task-v1", JSON.stringify(tasks)); }, [tasks, loaded]);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); localStorage.setItem("time-task-dark", dark ? "1" : "0"); }, [dark]);
  useEffect(() => { if (!runningId) return; const i = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(i); }, [runningId]);
  useEffect(() => { if (!focusOn) return; const i = setInterval(() => setFocusLeft(s => { if (s <= 1) { setFocusOn(false); return 0; } return s - 1; }), 1000); return () => clearInterval(i); }, [focusOn]);
  useEffect(() => { setFocusLeft(focusMin * 60); setFocusOn(false); }, [focusMin]);
  const dayTasks = useMemo(() => tasks.filter(t => t.date === viewDate && t.title.includes(query.trim())).sort((a, b) => (a.start || "99:99").localeCompare(b.start || "99:99") || a.createdAt - b.createdAt), [tasks, viewDate, query]);
  const planned = dayTasks.reduce((s, t) => s + t.durationMin, 0);
  const doneCount = dayTasks.filter(t => t.done).length;
  const liveSec = (t: Task) => t.actualSec + (runStart.current && runStart.current.id === t.id ? Math.floor((Date.now() - runStart.current.at) / 1000) : 0);
  const actualToday = dayTasks.reduce((s, t) => s + liveSec(t), 0);
  function add() { const t = title.trim(); if (!t) return; setTasks(p => [...p, { id: crypto.randomUUID(), title: t, date, start, durationMin, priority, category, done: false, actualSec: 0, createdAt: Date.now() }]); setTitle(""); setViewDate(date); }
  function stopRun() { if (!runStart.current) return; const prev = runStart.current; const addSec = Math.floor((Date.now() - prev.at) / 1000); setTasks(p => p.map(x => x.id === prev.id ? { ...x, actualSec: x.actualSec + addSec } : x)); runStart.current = null; setRunningId(null); }
  function toggleRun(t: Task) { if (runningId === t.id) { stopRun(); return; } stopRun(); runStart.current = { id: t.id, at: Date.now() }; setRunningId(t.id); }
  return (
    <main className="min-h-screen bg-muted/40 px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-3xl space-y-6">
        <header className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2"><Hourglass className="h-7 w-7 text-primary" /><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">タイムタスク</h1></div>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5"><Sparkles className="h-4 w-4" />予定時間・集中タイマー・かかった時間をひとつで管理</p>
          </div>
          <Button variant="outline" size="icon" onClick={() => setDark(!dark)} aria-label="テーマ切替">{dark ? <Sun /> : <Moon />}</Button>
        </header>
        <div className="grid grid-cols-3 gap-3">
          {[{ label: "表示中の予定", value: fmtMin(planned), icon: Clock3 }, { label: "完了", value: `${doneCount} / ${dayTasks.length}`, icon: CheckCircle2 }, { label: "集中した時間", value: fmtSec(actualToday), icon: Timer }].map((s, i) => (
            <Card key={i} className="tt-enter" style={{ animationDelay: `${i * 40}ms` }}><CardContent className="pt-4 pb-4"><div className="flex items-center gap-1.5 text-xs text-muted-foreground"><s.icon className="h-3.5 w-3.5" />{s.label}</div><div className="tt-num mt-1 text-lg font-bold sm:text-2xl">{s.value}</div></CardContent></Card>
          ))}
        </div>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Timer className="h-5 w-5 text-primary" />集中タイマー</CardTitle><CardDescription>ポモドーロ用。時間を選んでスタート。終わると自動で止まります。</CardDescription></CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <div className="tt-num text-4xl font-bold tracking-tight">{fmtSec(focusLeft)}</div>
            <div className="flex gap-1.5">{[15, 25, 45].map(m => (<Button key={m} size="sm" variant={focusMin === m ? "default" : "outline"} onClick={() => setFocusMin(m)}>{m}分</Button>))}</div>
            <Button onClick={() => setFocusOn(!focusOn)}>{focusOn ? <Pause /> : <Play />}{focusOn ? "一時停止" : "スタート"}</Button>
            <Button variant="outline" onClick={() => { setFocusOn(false); setFocusLeft(focusMin * 60); }}><RotateCcw />リセット</Button>
            {focusLeft === 0 && <Badge>おつかれさま！休憩してね</Badge>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>新しいタスク</CardTitle><CardDescription>日付と開始時刻、かける時間まで決めると、タイムラインに並びます。</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2"><Input value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => { if (e.key === "Enter") add(); }} placeholder="やることを入力…" className="flex-1" /><Button onClick={add}><Plus />追加</Button></div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />日付</span><Input type="date" value={date} onChange={e => setDate(e.target.value)} className="h-8 w-auto" />
              <span className="flex items-center gap-1 ml-1"><Clock3 className="h-3.5 w-3.5" />開始</span><Input type="time" value={start} onChange={e => setStart(e.target.value)} className="h-8 w-auto tt-num" />
              <span className="ml-1">時間</span>{durations.map(d => (<Button key={d} size="sm" variant={durationMin === d ? "default" : "outline"} onClick={() => setDurationMin(d)} className="tt-num">{d}分</Button>))}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><Flag className="h-3.5 w-3.5" />優先度</span>{(["high", "medium", "low"] as Priority[]).map(p => (<Button key={p} size="sm" variant={priority === p ? "default" : "outline"} onClick={() => setPriority(p)}>{priorityLabel[p]}</Button>))}
              <span className="ml-1">カテゴリ</span>{categories.map(c => (<Button key={c} size="sm" variant={category === c ? "default" : "outline"} onClick={() => setCategory(c)}>{c}</Button>))}
            </div>
          </CardContent>
        </Card>
        <div className="flex flex-wrap items-center gap-2">
          <Input type="date" value={viewDate} onChange={e => setViewDate(e.target.value)} className="h-9 w-auto bg-background" aria-label="表示する日付" />
          <Button size="sm" variant="outline" onClick={() => setViewDate(todayStr())}>今日</Button>
          <div className="relative flex-1 min-w-40"><Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" /><Input value={query} onChange={e => setQuery(e.target.value)} placeholder="検索…" className="pl-9 bg-background" /></div>
        </div>
        <Card>
          <CardHeader className="pb-3"><div className="flex items-center justify-between"><CardTitle className="text-base flex items-center gap-2"><ListTodo className="h-4 w-4" />タイムライン</CardTitle><Badge variant="secondary">{doneCount} / {dayTasks.length} 完了</Badge></div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary transition-all duration-300" style={{ width: dayTasks.length ? `${(doneCount / dayTasks.length) * 100}%` : "0%" }} /></div></CardHeader>
          <CardContent className="space-y-2">
            {dayTasks.length === 0 && (<div className="flex flex-col items-center gap-2 py-10 text-center text-muted-foreground"><Circle className="h-8 w-8" /><p className="text-sm">この日のタスクはありません。上の欄から追加してみてね。</p></div>)}
            {dayTasks.map(t => (
              <div key={t.id} className={cn("tt-enter flex items-center gap-3 rounded-xl border bg-card p-3", t.done && "opacity-60")}>
                <div className="tt-num w-[92px] shrink-0 text-xs leading-tight"><div className="font-semibold text-sm">{t.start || "--:--"}</div><div className="text-muted-foreground">〜 {endTime(t.start, t.durationMin) || "--:--"} ・ {t.durationMin}分</div></div>
                <Checkbox checked={t.done} onCheckedChange={v => setTasks(p => p.map(x => x.id === t.id ? { ...x, done: Boolean(v) } : x))} aria-label="完了" />
                {editing === t.id ? (<><Input value={editTitle} onChange={e => setEditTitle(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { const v = editTitle.trim(); if (v) setTasks(p => p.map(x => x.id === t.id ? { ...x, title: v } : x)); setEditing(null); } if (e.key === "Escape") setEditing(null); }} className="flex-1" autoFocus /><Button size="icon" variant="ghost" onClick={() => setEditing(null)} aria-label="キャンセル"><X /></Button></>) : (<>
                  <span className={cn("flex-1 text-sm", t.done && "line-through")}>{t.title}</span>
                  <Badge variant="outline">{t.category}</Badge>
                  <Badge variant={priorityVariant[t.priority]}>{priorityLabel[t.priority]}</Badge>
                  <span className="tt-num hidden sm:flex items-center gap-1 text-xs text-muted-foreground"><Timer className="h-3.5 w-3.5" />{fmtSec(liveSec(t))}</span>
                  <Button size="icon" variant={runningId === t.id ? "default" : "ghost"} onClick={() => toggleRun(t)} aria-label={runningId === t.id ? "タイマー停止" : "タイマー開始"}>{runningId === t.id ? <Pause /> : <Play />}</Button>
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(t.id); setEditTitle(t.title); }} aria-label="編集"><Pencil /></Button>
                  <Button size="icon" variant="ghost" onClick={() => setTasks(p => p.filter(x => x.id !== t.id))} aria-label="削除"><Trash2 className="text-destructive" /></Button>
                </>)}
              </div>
            ))}
          </CardContent>
        </Card>
        <p className="text-center text-xs text-muted-foreground">Built with jakubkrehel/skills (better-ui / better-motion / better-typography) · Next.js · データはこの端末に自動保存</p>
      </div>
    </main>
  );
}
