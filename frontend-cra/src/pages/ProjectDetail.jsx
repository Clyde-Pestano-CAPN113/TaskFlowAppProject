import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../services/api";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import "../styles/kanban.css";

const STATUSES = ["todo", "in-progress", "review", "completed"];
const TITLES = {
  todo: "To Do",
  "in-progress": "In Progress",
  review: "Review",
  completed: "Done"
};
const COLORS = {
  todo: "secondary",
  "in-progress": "warning",
  review: "info",
  completed: "success"
};

function getProgress(status) {
  if (status === "todo") return 10;
  if (status === "in-progress") return 50;
  if (status === "review") return 80;
  if (status === "completed") return 100;
  return 0;
}

function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  useEffect(() => {
    loadProject();
    loadTasks();
    // eslint-disable-next-line
  }, [id]);

  async function loadProject() {
    try {
      const r = await API.get("/api/projects/" + id);
      setProject(r.data);
    } catch (err) {
      console.error("Error loading project", err);
    }
  }

  async function loadTasks() {
    try {
      const r = await API.get("/api/tasks/project/" + id);
      setTasks(r.data);
    } catch (err) {
      console.error("Error loading tasks", err);
    }
  }

  async function createTask(e) {
    e.preventDefault();
    if (!title) return;

    try {
      const r = await API.post("/api/tasks", {
        title,
        project: id,
        status: "todo",
        dueDate: dueDate || undefined
      });
      setTasks(prev => [r.data, ...prev]);
      setTitle("");
      setDueDate("");
    } catch (err) {
      console.error("Create task failed", err);
      alert("Failed to create task");
    }
  }

  async function deleteTask(taskId) {
    if (!window.confirm("Delete task?")) return;
    try {
      await API.delete("/api/tasks/" + taskId);
      setTasks(prev => prev.filter(t => t._id !== taskId));
    } catch (err) {
      console.error("Delete task failed", err);
      alert("Failed to delete task");
    }
  }

  async function editTask(task) {
    const newTitle = prompt("Edit task title", task.title);
    if (!newTitle || newTitle === task.title) return;

    try {
      const r = await API.put("/api/tasks/" + task._id, { title: newTitle });
      setTasks(prev => prev.map(t => (t._id === r.data._id ? r.data : t)));
    } catch (err) {
      console.error("Edit task failed", err);
      alert("Failed to edit task");
    }
  }

  async function addComment(task) {
    const text = prompt("Add comment:");
    if (!text) return;

    try {
      const r = await API.post(`/api/tasks/${task._id}/comments`, { text });
      setTasks(prev => prev.map(t => (t._id === r.data._id ? r.data : t)));
    } catch (err) {
      console.error("Add comment failed", err);
      alert("Failed to add comment");
    }
  }

  async function onDragEnd(result) {
    if (!result.destination) return;

    const taskId = result.draggableId;
    const newStatus = result.destination.droppableId;

    try {
      const r = await API.put("/api/tasks/" + taskId, { status: newStatus });
      setTasks(prev => prev.map(t => (t._id === r.data._id ? r.data : t)));
    } catch (err) {
      console.error("Drag update failed", err);
    }
  }

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = tasks.filter(t => t.status === s);
    return acc;
  }, {});

  return (
    <div className="container-fluid p-4">
      {/* HEADER */}
      <div className="mb-4">
        <h3>{project?.name}</h3>
        <p className="text-muted">{project?.description}</p>
      </div>

      {/* CREATE TASK */}
      <form onSubmit={createTask} className="card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-5">
            <input
              className="form-control"
              placeholder="Task title..."
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div className="col-md-4">
            <input
              type="date"
              className="form-control"
              value={dueDate}
              onChange={e => setDueDate(e.target.value)}
            />
          </div>
          <div className="col-md-3">
            <button className="btn btn-primary w-100">Add Task</button>
          </div>
        </div>
      </form>

      {/* KANBAN BOARD */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="kanban-board">
          {STATUSES.map(status => (
            <div className="kanban-column" key={status}>
              <div className="kanban-column-header">
                <strong>{TITLES[status]}</strong>
                <span className={`badge bg-${COLORS[status]}`}>
                  {grouped[status]?.length || 0}
                </span>
              </div>

              <Droppable droppableId={status}>
                {provided => (
                  <div
                    className="kanban-column-body"
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                  >
                    {grouped[status]?.map((task, index) => {
                      const overdue =
                        task.dueDate &&
                        new Date(task.dueDate) < new Date() &&
                        task.status !== "completed";

                      return (
                        <Draggable
                          key={task._id}
                          draggableId={task._id}
                          index={index}
                        >
                          {prov => (
                            <div
                              ref={prov.innerRef}
                              {...prov.draggableProps}
                              {...prov.dragHandleProps}
                              className="kanban-card"
                              style={{
                                ...prov.draggableProps.style, // 🔥 THIS MAKES IT MOVE
                                borderLeft: overdue
                                  ? "5px solid red"
                                  : "5px solid transparent"
                              }}
                            >
                              {/* TITLE + ACTIONS */}
                              <div className="d-flex justify-content-between">
                                <strong>{task.title}</strong>
                                <div className="d-flex gap-1">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-primary"
                                    onClick={() => editTask(task)}
                                  >
                                    ✎
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => deleteTask(task._id)}
                                  >
                                    ✕
                                  </button>
                                </div>
                              </div>

                              {/* AVATAR + STATUS */}
                              <div className="d-flex justify-content-between align-items-center mt-2">
                                <img
                                  src={`https://api.dicebear.com/7.x/identicon/svg?seed=${
                                    task.createdBy?.username || "user"
                                  }`}
                                  width="28"
                                  height="28"
                                  style={{ borderRadius: "50%" }}
                                  alt="avatar"
                                />
                                <span
                                  className={`badge bg-${COLORS[task.status]}`}
                                >
                                  {task.status}
                                </span>
                              </div>

                              {/* DUE DATE */}
                              {task.dueDate && (
                                <div
                                  className={`small mt-2 ${
                                    overdue
                                      ? "text-danger fw-bold"
                                      : "text-muted"
                                  }`}
                                >
                                  Due:{" "}
                                  {new Date(
                                    task.dueDate
                                  ).toLocaleDateString()}
                                </div>
                              )}

                              {/* PROGRESS BAR */}
                              <div
                                className="progress mt-2"
                                style={{ height: 6 }}
                              >
                                <div
                                  className="progress-bar bg-success"
                                  style={{
                                    width: `${getProgress(task.status)}%`
                                  }}
                                />
                              </div>

                              {/* COMMENTS */}
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-secondary mt-2 w-100"
                                onClick={() => addComment(task)}
                              >
                                💬 Comment
                              </button>

                              {task.comments?.length > 0 && (
                                <div className="small text-muted mt-1">
                                  {task.comments.map(c => (
                                    <div key={c._id}>
                                      <strong>
                                        {c.user?.username || "user"}:
                                      </strong>{" "}
                                      {c.text}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      );
                    })}

                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

export default ProjectDetail;
