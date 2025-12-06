"use client";

import api from "@/lib/api";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

export default function DashboardClient({ initialTasks }: any) {
  const [tasks, setTasks] = useState(initialTasks);
  const [search, setSearch] = useState("");

  const [newTask, setNewTask] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [editingTask, setEditingTask] = useState<any>(null);

  const router = useRouter();

  // Client auth guard for refresh
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) router.push("/login");
  }, []);

  async function loadTasks() {
    try {
      const res = await api.get(`/tasks?search=${search}`);
      setTasks(res.data.data);
    } catch {
      toast.error("Failed to load tasks");
    }
  }

  useEffect(() => {
    loadTasks();
  }, [search]);

  async function addTask() {
    if (!newTask.trim()) return toast.error("Task title is required");

    await api.post("/tasks", {
      title: newTask,
      description: newDescription,
    });

    toast.success("Task added");
    setNewTask("");
    setNewDescription("");
    loadTasks();
  }

  async function saveEdit() {
    await api.patch(`/tasks/${editingTask.id}`, {
      title: editingTask.title,
      description: editingTask.description,
    });

    toast.success("Task updated");
    setEditingTask(null);
    loadTasks();
  }

  async function toggleTask(id: number) {
    await api.post(`/tasks/${id}/toggle`);
    loadTasks();
    toast.success("Toggled");
  }

  async function deleteTask(id: number) {
    await api.delete(`/tasks/${id}`);
    toast.success("Deleted");
    loadTasks();
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Your Tasks</h1>

      {/* Search */}
      <div className="max-w-xl mx-auto mb-4">
        <input
          className="w-full px-4 py-3 border rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400"
          placeholder="Search task..."
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Add Task */}
      <div className="max-w-xl mx-auto bg-white p-6 rounded-xl shadow-lg mb-10">
        <h2 className="text-xl font-semibold mb-4">Add New Task</h2>

        <input
          className="w-full mb-3 px-4 py-3 border rounded-lg"
          placeholder="Task Title"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />

        <textarea
          className="w-full mb-3 px-4 py-3 border rounded-lg"
          placeholder="Task Description"
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          rows={3}
        />

        <button
          onClick={addTask}
          className="bg-green-600 text-white w-full py-3 rounded-lg hover:bg-green-700"
        >
          Add Task
        </button>
      </div>

      {/* Task List */}
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-lg">
        {tasks.length === 0 ? (
          <p className="text-center text-gray-500">No tasks found.</p>
        ) : (
          <ul className="space-y-4">
            {tasks.map((t: any) => (
              <li
                key={t.id}
                className="p-4 bg-gray-50 rounded-lg shadow-sm border"
              >
                {editingTask?.id === t.id ? (
                  <div className="space-y-3">
                    <input
                      className="w-full px-3 py-2 border rounded-lg"
                      value={editingTask.title}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          title: e.target.value,
                        })
                      }
                    />

                    <textarea
                      className="w-full px-3 py-2 border rounded-lg"
                      rows={3}
                      value={editingTask.description}
                      onChange={(e) =>
                        setEditingTask({
                          ...editingTask,
                          description: e.target.value,
                        })
                      }
                    />

                    <button
                      onClick={saveEdit}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start">
                      <div>
                        <h3
                          className={`text-lg font-semibold ${
                            t.status === "COMPLETED"
                              ? "line-through text-gray-500"
                              : ""
                          }`}
                        >
                          {t.title}
                        </h3>

                        <p className="text-gray-600 text-sm mt-1">
                          {t.description}
                        </p>
                      </div>

                      <span
                        className={`text-sm px-2 py-1 rounded-full ${
                          t.status === "COMPLETED"
                            ? "bg-green-200 text-green-700"
                            : "bg-yellow-200 text-yellow-700"
                        }`}
                      >
                        {t.status === "COMPLETED" ? "Completed" : "Pending"}
                      </span>
                    </div>

                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => setEditingTask(t)}
                        className="bg-yellow-500 text-white px-3 py-2 rounded-lg hover:bg-yellow-600"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => toggleTask(t.id)}
                        className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700"
                      >
                        Toggle
                      </button>

                      <button
                        onClick={() => deleteTask(t.id)}
                        className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700"
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
