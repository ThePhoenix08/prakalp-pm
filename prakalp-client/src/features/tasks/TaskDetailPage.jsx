import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../auth/authSlice'
import {
  useGetTaskByIdQuery, useUpdateTaskMutation, useDeleteTaskMutation,
  useGetTaskCommentsQuery, useCreateCommentMutation,
  useGetActivityQuery,
} from '../../app/apiService'
import {
  PageHeader, Button, Badge, Card, Select, Textarea,
  LoadingPage, ErrorBanner, EmptyState, ConfirmDialog,
} from '../../components/ui'
import styles from './TaskDetail.module.css'

function CommentSection({ taskId }) {
  const { data, isLoading } = useGetTaskCommentsQuery(taskId)
  const [createComment, { isLoading: posting }] = useCreateCommentMutation()
  const [text, setText] = useState('')
  const user = useSelector(selectCurrentUser)

  const comments = data?.data || []

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    try {
      await createComment({ taskId, text }).unwrap()
      setText('')
    } catch {}
  }

  return (
    <div className={styles.commentSection}>
      <h3 className={styles.sectionTitle}>Comments <span className={styles.count}>{comments.length}</span></h3>

      <form onSubmit={handleSubmit} className={styles.commentForm}>
        <div className={styles.commentAvatar}>
          {(user?.name || 'U').charAt(0).toUpperCase()}
        </div>
        <div className={styles.commentInputWrap}>
          <Textarea
            placeholder="Add a comment…"
            value={text}
            onChange={e => setText(e.target.value)}
            rows={2}
          />
          <Button type="submit" size="sm" loading={posting} disabled={!text.trim()}>
            Post
          </Button>
        </div>
      </form>

      {isLoading && <div className={styles.loadingComments}>Loading…</div>}

      {comments.length === 0 && !isLoading
        ? <EmptyState icon="💬" title="No comments yet" description="Be the first to add a comment." />
        : (
          <div className={styles.commentList}>
            {comments.map(c => (
              <div key={c.id} className={styles.commentItem}>
                <div className={styles.commentAvatar}>
                  {(c.user?.name || '?').charAt(0).toUpperCase()}
                </div>
                <div className={styles.commentBody}>
                  <div className={styles.commentHeader}>
                    <span className={styles.commentAuthor}>{c.user?.name || 'Unknown'}</span>
                    <span className={styles.commentTime}>
                      {new Date(c.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className={styles.commentText}>{c.text || c.meta?.text}</p>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}

function ActivitySection({ taskId }) {
  const { data, isLoading } = useGetActivityQuery({ entity: 'Task', entityId: taskId })
  const activities = data?.data || []

  const ACTION_ICONS = {
    TASK_CREATED: '✦',
    COMMENT_ADDED: '💬',
    STATUS_CHANGED: '◎',
    TASK_UPDATED: '✎',
  }

  if (isLoading) return null

  return (
    <div className={styles.activitySection}>
      <h3 className={styles.sectionTitle}>Activity</h3>
      {activities.length === 0
        ? <p className={styles.noActivity}>No activity yet</p>
        : (
          <div className={styles.activityList}>
            {activities.map(a => (
              <div key={a.id} className={styles.activityItem}>
                <span className={styles.activityIcon}>{ACTION_ICONS[a.action] || '·'}</span>
                <div className={styles.activityBody}>
                  <span className={styles.activityUser}>{a.user?.name}</span>
                  {' '}
                  <span className={styles.activityAction}>{a.action?.replace(/_/g, ' ').toLowerCase()}</span>
                  {a.meta?.text && <span className={styles.activityMeta}> — "{a.meta.text}"</span>}
                  <span className={styles.activityTime}>{new Date(a.createdAt).toLocaleString()}</span>
                </div>
              </div>
            ))}
          </div>
        )
      }
    </div>
  )
}

export default function TaskDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)
  const canManage = user?.role === 'PROJECT_MANAGER' || user?.role === 'ADMIN'

  const { data, isLoading, error } = useGetTaskByIdQuery(id)
  const [updateTask, { isLoading: updating }] = useUpdateTaskMutation()
  const [deleteTask, { isLoading: deleting }] = useDeleteTaskMutation()
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const task = data?.data

  const handleStatusChange = async (status) => {
    await updateTask({ id, status }).unwrap()
  }

  const handleDelete = async () => {
    await deleteTask(id).unwrap()
    navigate('/tasks')
  }

  if (isLoading) return <LoadingPage />
  if (error || !task) return <ErrorBanner message="Task not found" />

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <button className={styles.backBtn} onClick={() => navigate(-1)}>← Back</button>
        {canManage && (
          <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
            Delete Task
          </Button>
        )}
      </div>

      <div className={styles.layout}>
        {/* Main */}
        <div className={styles.main}>
          <div className={styles.taskHeader}>
            <div className={styles.badgeRow}>
              <Badge value={task.priority} />
              <Badge value={task.status} />
            </div>
            <h1 className={styles.taskTitle}>{task.title}</h1>
            {task.description && (
              <p className={styles.taskDesc}>{task.description}</p>
            )}
          </div>

          <CommentSection taskId={id} />
          <ActivitySection taskId={id} />
        </div>

        {/* Sidebar */}
        <aside className={styles.sidebar}>
          <Card className={styles.metaCard}>
            <h3 className={styles.metaTitle}>Details</h3>

            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Status</span>
              <Select
                value={task.status}
                onChange={e => handleStatusChange(e.target.value)}
              >
                <option value="PENDING">Pending</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
              </Select>
            </div>

            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Priority</span>
              <Badge value={task.priority} />
            </div>

            {task.dueDate && (
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Due date</span>
                <span className={styles.metaValue}>
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </div>
            )}

            {task.assignedUser && (
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Assignee</span>
                <div className={styles.assigneeRow}>
                  <div className={styles.assigneeAvatar}>
                    {task.assignedUser.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className={styles.assigneeName}>{task.assignedUser.name}</span>
                </div>
              </div>
            )}

            {task.project && (
              <div className={styles.metaItem}>
                <span className={styles.metaLabel}>Project</span>
                <span className={styles.metaLink} onClick={() => navigate(`/projects/${task.projectId}`)}>
                  ◫ {task.project.name}
                </span>
              </div>
            )}

            <div className={styles.metaItem}>
              <span className={styles.metaLabel}>Created</span>
              <span className={styles.metaValue}>
                {new Date(task.createdAt).toLocaleDateString()}
              </span>
            </div>
          </Card>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Task"
        message="This will permanently delete the task and all its comments."
        danger
      />
    </div>
  )
}
