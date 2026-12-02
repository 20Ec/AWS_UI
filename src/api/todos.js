import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://aws-api-vicf.onrender.com/api",
  headers: { "Content-Type": "application/json" },
});

export async function getTodos() {
  const { data } = await api.get("/todos");
  return data.todos;
}

export async function createTodo(text) {
  const { data } = await api.post("/todos", { text });
  return data.todo;
}

export async function updateTodo(id, updates) {
  const { data } = await api.patch(`/todos/${id}`, updates);
  return data.todo;
}

export async function deleteTodo(id) {
  await api.delete(`/todos/${id}`);
}
