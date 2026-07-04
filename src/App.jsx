import { useEffect, useState, useCallback } from 'react';
import { api } from './api';
import './App.css';

const STATUSES = ['pending', 'in_progress', 'done'];
const PRIORITIES = ['low', 'medium', 'high'];

const STATUS_LABELS = {
  pending: 'Pending',
  in_progress: 'In progress',
  done: 'Done',
};

function TaskForm({ onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Give the task a title.');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await onCreate({ title, description, priority });
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="task-form-row">
        <input
          type="text"
          placeholder="What needs doing?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)} priority</option>
          ))}
        </select>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding…' : 'Add task'}
        </button>
      </div>
      <input
        type="text"
        className="task-form-desc"
        placeholder="Add a short description (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      {error && <p className="form-error">{error}</p>}
    </form>
  );
}

function TaskCard({ task, onUpdateStatus, onDelete }) {
  return (
    <li className={`task-card priority-${task.priority}`}>
      <div className="task-card-main">
        <div>
          <h3>{task.title}</h3>
          {task.description && <p className="task-desc">{task.description}</p>}
        </div>
        <span className={`badge badge-${task.priority}`}>{task.priority}</span>
      </div>
      <div className="task-card-footer">
        <select
          value={task.status}
          onChange={(e) => onUpdateStatus(task.id, e.target.value)}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>{STATUS_LABELS[s]}</option>
          ))}
        </select>
        <button className="delete-btn" onClick={() => onDelete(task.id)}>Delete</button>
      </div>
    </li>
  );
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters = statusFilter ? { status: statusFilter } : {};
      const data = await api.getTasks(filters);
      setTasks(data);
    } catch (err) {
      setError('Could not reach the API. Is the server running on port 4000?');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const handleCreate = async (task) => {
    const created = await api.createTask(task);
    setTasks((prev) => [created, ...prev]);
  };

  const handleUpdateStatus = async (id, status) => {
    const updated = await api.updateTask(id, { status });
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
  };

  const handleDelete = async (id) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const counts = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter((t) => t.status === s).length;
    return acc;
  }, {});

  return (
    <div className="app">
      <header className="app-header">
        <h1>Task Manager</h1>
        <p className="subtitle">A small full-stack project — React, Express, SQLite.</p>
      </header>

      <TaskForm onCreate={handleCreate} />

      <div className="filters">
        <button
          className={statusFilter === '' ? 'active' : ''}
          onClick={() => setStatusFilter('')}
        >
          All ({tasks.length})
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            className={statusFilter === s ? 'active' : ''}
            onClick={() => setStatusFilter(s)}
          >
            {STATUS_LABELS[s]} ({counts[s] || 0})
          </button>
        ))}
      </div>

      {loading && <p className="status-msg">Loading tasks…</p>}
      {error && <p className="status-msg error">{error}</p>}

      {!loading && !error && tasks.length === 0 && (
        <p className="status-msg">No tasks yet. Add one above.</p>
      )}

      <ul className="task-list">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onUpdateStatus={handleUpdateStatus}
            onDelete={handleDelete}
          />
        ))}
      </ul>
    </div>
  );
}
