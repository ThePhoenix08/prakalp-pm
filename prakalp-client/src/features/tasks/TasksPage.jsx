import { useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "../auth/authSlice";
import {
  useGetTasksQuery,
} from "../../app/apiService";
import {
  PageHeader,
  Badge,
  EmptyState,
  LoadingPage,
  ErrorBanner,
} from "../../components/ui";
import styles from "./Tasks.module.css";

const PRIORITY_ORDER = { HIGH: 0, MEDIUM: 1, LOW: 2 };
const STATUS_COLS = ["PENDING", "IN_PROGRESS", "COMPLETED"];
const STATUS_LABELS = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
};
const STATUS_ACCENTS = {
  PENDING: "var(--yellow)",
  IN_PROGRESS: "var(--accent)",
  COMPLETED: "var(--green)",
};

function TaskCard({ task }) {
  return (
    <Link to={`/tasks/${task.id}`} className={styles.taskCard}>
      <div className={styles.taskCardTop}>
        <Badge value={task.priority} />
        {task.dueDate && (
          <span className={styles.taskDue}>
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
      </div>
      <h3 className={styles.taskCardTitle}>{task.title}</h3>
      {task.description && (
        <p className={styles.taskCardDesc}>{task.description}</p>
      )}
      <div className={styles.taskCardBottom}>
        {task.project && (
          <span className={styles.taskProject}>◫ {task.project.name}</span>
        )}
        {task.assignedUser && (
          <div className={styles.taskAssignee} title={task.assignedUser.name}>
            {task.assignedUser.name?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>
    </Link>
  );
}

export default function TasksPage() {
  const user = useSelector(selectCurrentUser);
  const isManagerOrAdmin =
    user?.role === "PROJECT_MANAGER" || user?.role === "ADMIN";

  const queryParams = isManagerOrAdmin ? undefined : { assignedToId: user?.id };

  const { data, isLoading, error } = useGetTasksQuery(queryParams, {
    skip: !user?.id,
  });
  const tasks = data?.data || [];

  const [view, setView] = useState("board");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = tasks
    .filter((t) => filter === "All" || t.priority === filter)
    .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);

  const byStatus = STATUS_COLS.reduce((acc, s) => {
    acc[s] = filtered.filter((t) => t.status === s);
    return acc;
  }, {});

  return (
    <div className={styles.page}>
      <PageHeader
        title={isManagerOrAdmin ? "All Tasks" : "My Tasks"}
        subtitle={`${tasks.length} task${tasks.length !== 1 ? "s" : ""}`}
      />

      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="Search tasks…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.filters}>
          {["All", "HIGH", "MEDIUM", "LOW"].map((p) => (
            <button
              key={p}
              className={`${styles.filterBtn} ${filter === p ? styles.filterActive : ""}`}
              onClick={() => setFilter(p)}
            >
              {p === "All" ? "All" : p.charAt(0) + p.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <div className={styles.viewToggle}>
          <button
            className={`${styles.viewBtn} ${view === "board" ? styles.viewActive : ""}`}
            onClick={() => setView("board")}
          >
            ⊞ Board
          </button>
          <button
            className={`${styles.viewBtn} ${view === "list" ? styles.viewActive : ""}`}
            onClick={() => setView("list")}
          >
            ☰ List
          </button>
        </div>
      </div>

      {isLoading && <LoadingPage />}
      {error && <ErrorBanner message="Failed to load tasks" />}

      {!isLoading &&
        !error &&
        (filtered.length === 0 ? (
          <EmptyState
            icon="✓"
            title="No tasks found"
            description="Tasks assigned to you will appear here."
          />
        ) : view === "board" ? (
          <div className={styles.board}>
            {STATUS_COLS.map((status) => (
              <div key={status} className={styles.column}>
                <div
                  className={styles.colHeader}
                  style={{ "--accent-col": STATUS_ACCENTS[status] }}
                >
                  <span
                    className={styles.colDot}
                    style={{ background: STATUS_ACCENTS[status] }}
                  />
                  <span className={styles.colLabel}>
                    {STATUS_LABELS[status]}
                  </span>
                  <span className={styles.colCount}>
                    {byStatus[status].length}
                  </span>
                </div>
                <div className={styles.colBody}>
                  {byStatus[status].length === 0 ? (
                    <div className={styles.emptyCol}>No tasks</div>
                  ) : (
                    byStatus[status].map((t) => (
                      <TaskCard key={t.id} task={t} />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.list}>
            {filtered.map((t) => (
              <Link key={t.id} to={`/tasks/${t.id}`} className={styles.listRow}>
                <span
                  className={styles.listDot}
                  style={{ background: STATUS_ACCENTS[t.status] }}
                />
                <span className={styles.listTitle}>{t.title}</span>
                <div className={styles.listBadges}>
                  <Badge value={t.priority} />
                  <Badge value={t.status} />
                </div>
                {t.dueDate && (
                  <span className={styles.listDue}>
                    {new Date(t.dueDate).toLocaleDateString()}
                  </span>
                )}
                {t.project && (
                  <span className={styles.listProject}>◫ {t.project.name}</span>
                )}
              </Link>
            ))}
          </div>
        ))}
    </div>
  );
}
