import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCheck,
  ClipboardList,
  LoaderCircle,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { createTodo, deleteTodo, getTodos, updateTodo } from "./api/todos.js";

function getErrorMessage(error) {
  return error.response?.data?.message || error.message || "Something went wrong. Please try again.";
}

function App() {
  const [todos, setTodos] = useState([]);
  const [taskText, setTaskText] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadTodos = useCallback(async () => {
    setError("");
    try {
      setTodos(await getTodos());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  const completedCount = useMemo(() => todos.filter((todo) => todo.completed).length, [todos]);
  const remainingCount = todos.length - completedCount;

  async function handleAdd(event) {
    event.preventDefault();
    const text = taskText.trim();
    if (!text || saving) return;

    setSaving(true);
    setError("");
    try {
      const todo = await createTodo(text);
      setTodos((current) => [todo, ...current]);
      setTaskText("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(todo) {
    setError("");
    try {
      const updated = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos((current) => current.map((item) => (item._id === updated._id ? updated : item)));
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function handleSaveEdit(todo) {
    const text = editingText.trim();
    if (!text) {
      setError("A task cannot be empty.");
      return;
    }
    setError("");
    try {
      const updated = await updateTodo(todo._id, { text });
      setTodos((current) => current.map((item) => (item._id === updated._id ? updated : item)));
      setEditingId(null);
      setEditingText("");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function handleDelete(id) {
    setError("");
    try {
      await deleteTodo(id);
      setTodos((current) => current.filter((todo) => todo._id !== id));
      if (editingId === id) setEditingId(null);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  return (
    <main className="min-h-screen px-4 pb-14 pt-8 sm:px-8 sm:pt-12">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex items-center justify-between">
          <a className="flex items-center gap-3" href="/" aria-label="Daylight home">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lavender text-white shadow-lg shadow-lavender/20">
              <CheckCheck size={21} strokeWidth={2.5} />
            </span>
            <span className="text-lg font-bold tracking-tight text-ink">daylight</span>
          </a>
          <span className="hidden items-center gap-2 rounded-full border border-white bg-white/70 px-4 py-2 text-sm text-muted shadow-sm sm:flex">
            <Sparkles size={15} className="text-amber-500" />
            A little progress adds up
          </span>
        </header>

        <section className="mb-8 grid gap-8 md:grid-cols-[1fr_280px] md:items-end">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.16em] text-lavender">
              Your personal workspace
            </p>
            <h1 className="text-4xl font-bold tracking-tight text-ink sm:text-5xl">
              Make room for
              <br className="hidden sm:block" /> what matters.
            </h1>
            <p className="mt-4 max-w-lg text-base leading-7 text-muted">
              Keep your day clear and your next step close. One task at a time.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <StatCard label="Total tasks" value={todos.length} icon={<ClipboardList size={17} />} />
            <StatCard
              label="Completed"
              value={completedCount}
              icon={<Check size={17} />}
              accent
            />
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-white bg-white shadow-card">
          <div className="border-b border-slate-100 p-5 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-ink">Today&apos;s tasks</h2>
                <p className="mt-1 text-sm text-muted">
                  {remainingCount === 0 && todos.length > 0
                    ? "Everything is done. Nice work!"
                    : `${remainingCount} ${remainingCount === 1 ? "task" : "tasks"} left to go`}
                </p>
              </div>
              <span className="rounded-full bg-lavender/10 px-3 py-1.5 text-xs font-semibold text-lavender">
                {new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
              </span>
            </div>

            <form onSubmit={handleAdd} className="flex gap-2 rounded-2xl bg-slate-50 p-2 focus-within:ring-2 focus-within:ring-lavender/30">
              <label className="sr-only" htmlFor="new-task">Add a task</label>
              <input
                id="new-task"
                className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-slate-400"
                maxLength={200}
                onChange={(event) => setTaskText(event.target.value)}
                placeholder="What needs to get done?"
                value={taskText}
              />
              <button
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-lavender px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
                disabled={saving || !taskText.trim()}
                type="submit"
              >
                {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Plus size={17} />}
                <span className="hidden sm:inline">Add task</span>
              </button>
            </form>
          </div>

          <div className="p-3 sm:p-5">
            {error && (
              <div role="alert" className="mb-3 flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <span>{error}</span>
                <button aria-label="Dismiss error" className="ml-3 shrink-0" onClick={() => setError("")} type="button">
                  <X size={17} />
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
                <LoaderCircle size={18} className="animate-spin text-lavender" />
                Loading your tasks…
              </div>
            ) : todos.length === 0 ? (
              <div className="flex flex-col items-center px-6 py-14 text-center">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-lavender/10 text-lavender">
                  <ClipboardList size={25} />
                </span>
                <h3 className="font-semibold text-ink">A fresh start</h3>
                <p className="mt-1 max-w-xs text-sm leading-6 text-muted">
                  Add your first task above and make today a little more intentional.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {todos.map((todo) => (
                  <li className="group flex items-center gap-3 px-2 py-4 sm:px-3" key={todo._id}>
                    <button
                      aria-label={todo.completed ? `Mark ${todo.text} as pending` : `Mark ${todo.text} as completed`}
                      aria-pressed={todo.completed}
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition ${
                        todo.completed
                          ? "bg-emerald-500 text-white"
                          : "border-2 border-slate-300 text-transparent hover:border-lavender"
                      }`}
                      onClick={() => handleToggle(todo)}
                      type="button"
                    >
                      {todo.completed && <Check size={14} strokeWidth={3} />}
                    </button>

                    {editingId === todo._id ? (
                      <form
                        className="flex min-w-0 flex-1 gap-2"
                        onSubmit={(event) => {
                          event.preventDefault();
                          handleSaveEdit(todo);
                        }}
                      >
                        <label className="sr-only" htmlFor={`edit-${todo._id}`}>Edit task</label>
                        <input
                          autoFocus
                          className="min-w-0 flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-lavender"
                          id={`edit-${todo._id}`}
                          maxLength={200}
                          onChange={(event) => setEditingText(event.target.value)}
                          value={editingText}
                        />
                        <button aria-label="Save task" className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" type="submit">
                          <Check size={17} />
                        </button>
                        <button
                          aria-label="Cancel edit"
                          className="rounded-lg p-2 text-muted hover:bg-slate-100"
                          onClick={() => setEditingId(null)}
                          type="button"
                        >
                          <X size={17} />
                        </button>
                      </form>
                    ) : (
                      <>
                        <span className={`min-w-0 flex-1 break-words text-sm leading-6 ${
                          todo.completed ? "text-slate-400 line-through" : "text-slate-700"
                        }`}>
                          {todo.text}
                        </span>
                        <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
                          <button
                            aria-label={`Edit ${todo.text}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-ink"
                            onClick={() => {
                              setEditingId(todo._id);
                              setEditingText(todo.text);
                              setError("");
                            }}
                            type="button"
                          >
                            <Pencil size={16} />
                          </button>
                          <button
                            aria-label={`Delete ${todo.text}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => handleDelete(todo._id)}
                            type="button"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {todos.length > 0 && (
            <footer className="flex items-center justify-between border-t border-slate-100 px-5 py-4 text-xs text-muted sm:px-8">
              <span>{completedCount} of {todos.length} completed</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                You&apos;re doing great
              </span>
            </footer>
          )}
        </section>
        <p className="mt-6 text-center text-xs text-slate-400">Small steps. Clear mind. You&apos;ve got this.</p>
      </div>
    </main>
  );
}

function StatCard({ label, value, icon, accent = false }) {
  return (
    <div className="rounded-2xl border border-white bg-white/80 p-4 shadow-sm sm:p-5">
      <span className={`mb-3 flex h-8 w-8 items-center justify-center rounded-xl ${
        accent ? "bg-emerald-50 text-emerald-600" : "bg-violet-50 text-lavender"
      }`}>
        {icon}
      </span>
      <p className="text-2xl font-bold tracking-tight text-ink">{value}</p>
      <p className="mt-0.5 text-xs font-medium text-muted">{label}</p>
    </div>
  );
}

export default App;
