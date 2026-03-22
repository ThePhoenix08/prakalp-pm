import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../auth/authSlice'
import {
  useGetProjectByIdQuery, useUpdateProjectMutation, useDeleteProjectMutation,
  useAddMemberMutation, useRemoveMemberMutation, useGetAllUsersQuery,
  useCreateTaskMutation, useGetTasksQuery,
} from '../../app/apiService'
import {
  PageHeader, Button, Badge, Card, Modal, Input, Textarea, Select,
  EmptyState, LoadingPage, ErrorBanner, ProgressBar, ConfirmDialog,
} from '../../components/ui'
import styles from './ProjectDetail.module.css'

function TaskRow({ task }) {
  return (
    <Link to={`/tasks/${task.id}`} className={styles.taskRow}>
      <div className={styles.taskLeft}>
        <span className={`${styles.taskDot} ${styles[`dot${task.status.replace('_', '')}`]}`} />
        <span className={styles.taskTitle}>{task.title}</span>
      </div>
      <div className={styles.taskRight}>
        <Badge value={task.priority} />
        <Badge value={task.status} />
        {task.dueDate && (
          <span className={styles.taskDue}>{new Date(task.dueDate).toLocaleDateString()}</span>
        )}
      </div>
    </Link>
  )
}

function CreateTaskModal({ isOpen, onClose, projectId, members }) {
  const [form, setForm] = useState({
    title: '', description: '', priority: 'MEDIUM', status: 'PENDING',
    dueDate: '', assignedToId: '', projectId,
  })
  const [createTask, { isLoading, error }] = useCreateTaskMutation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      form.dueDate = new Date(form.dueDate).toISOString();
      await createTask({ ...form, projectId }).unwrap()
      setForm({ title: '', description: '', priority: 'MEDIUM', status: 'PENDING', dueDate: '', assignedToId: '', projectId })
      onClose()
    } catch {}
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Task">
      {error?.data?.message && <ErrorBanner message={error.data.message} />}
      <form onSubmit={handleSubmit} className={styles.form}>
        <Input label="Task title" placeholder="e.g. Design login screen" value={form.title}
          onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />
        <Textarea label="Description" placeholder="Describe the task..." value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} />
        <div className={styles.row2}>
          <Select label="Priority" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </Select>
          <Select label="Status" value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </Select>
        </div>
        <div className={styles.row2}>
          <Input label="Due date" type="date" value={form.dueDate}
            onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
          <Select label="Assign to" value={form.assignedToId}
            onChange={e => setForm(f => ({ ...f, assignedToId: e.target.value }))}>
            <option value="">Unassigned</option>
            {members.map(m => (
              <option key={m.userId} value={m.userId}>{m.user?.name || m.userId}</option>
            ))}
          </Select>
        </div>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
          <Button type="submit" loading={isLoading}>Create Task</Button>
        </div>
      </form>
    </Modal>
  )
}

function AddMemberModal({ isOpen, onClose, projectId, currentMemberIds }) {
  const [userId, setUserId] = useState('')
  const { data } = useGetAllUsersQuery()
  const [addMember, { isLoading }] = useAddMemberMutation()
  const allUsers = data?.data || []
  const eligible = allUsers.filter(u => !currentMemberIds.includes(u.id))

  const handleAdd = async () => {
    if (!userId) return
    try { await addMember({ projectId, userId }).unwrap(); onClose(); setUserId('') } catch {}
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Member" size="sm">
      <div className={styles.form}>
        <Select label="Select user" value={userId} onChange={e => setUserId(e.target.value)}>
          <option value="">Choose a user…</option>
          {eligible.map(u => (
            <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
          ))}
        </Select>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button onClick={handleAdd} loading={isLoading} disabled={!userId}>Add</Button>
        </div>
      </div>
    </Modal>
  )
}

export default function ProjectDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)
  const canManage = user?.role === 'PROJECT_MANAGER' || user?.role === 'ADMIN'

  const { data, isLoading, error } = useGetProjectByIdQuery(id)
  const { data: tasksData } = useGetTasksQuery(id)
  const [updateProject] = useUpdateProjectMutation()
  const [deleteProject, { isLoading: deleting }] = useDeleteProjectMutation()
  const [removeMember] = useRemoveMemberMutation()

  const [showCreateTask, setShowCreateTask] = useState(false)
  const [showAddMember, setShowAddMember] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editStatus, setEditStatus] = useState(false)

  const project = data?.data
  const tasks = tasksData?.data || project?.tasks || []
  const members = project?.members || []
  const memberIds = members.map(m => m.userId)

  const completedTasks = tasks.filter(t => t.status === 'COMPLETED').length
  const pct = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0

  const handleDelete = async () => {
    await deleteProject(id).unwrap()
    navigate('/projects')
  }

  const handleStatusChange = async (status) => {
    await updateProject({ id, status }).unwrap()
    setEditStatus(false)
  }

  if (isLoading) return <LoadingPage />
  if (error || !project) return <ErrorBanner message="Project not found" />

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/projects')}>← Projects</button>
          <div className={styles.titleRow}>
            <div className={styles.projectInitial}>{project.name.charAt(0)}</div>
            <div>
              <h1 className={styles.projectName}>{project.name}</h1>
              <div className={styles.projectMeta}>
                {editStatus && canManage ? (
                  <select
                    className={styles.statusSelect}
                    defaultValue={project.status}
                    onChange={e => handleStatusChange(e.target.value)}
                    onBlur={() => setEditStatus(false)}
                    autoFocus
                  >
                    <option value="PLANNED">Planned</option>
                    <option value="ACTIVE">Active</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                ) : (
                  <span onClick={() => canManage && setEditStatus(true)}>
                    <Badge value={project.status} />
                  </span>
                )}
                {project.startDate && (
                  <span className={styles.metaText}>
                    {new Date(project.startDate).toLocaleDateString()} → {project.endDate ? new Date(project.endDate).toLocaleDateString() : 'Ongoing'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
        {canManage && (
          <div className={styles.headerActions}>
            <Button variant="ghost" size="sm" onClick={() => setShowAddMember(true)}>+ Member</Button>
            <Button size="sm" onClick={() => setShowCreateTask(true)}>+ Task</Button>
            <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>Delete</Button>
          </div>
        )}
      </div>

      {project.description && (
        <p className={styles.description}>{project.description}</p>
      )}

      {/* Progress */}
      <Card className={styles.progressCard}>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>Progress — {completedTasks}/{tasks.length} tasks</span>
          <span className={styles.progressPct}>{pct}%</span>
        </div>
        <ProgressBar value={completedTasks} max={tasks.length || 1} color={pct === 100 ? 'var(--green)' : 'var(--accent)'} />
      </Card>

      <div className={styles.body}>
        {/* Tasks */}
        <section>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Tasks <span className={styles.count}>{tasks.length}</span></h2>
            {canManage && (
              <Button size="sm" variant="secondary" onClick={() => setShowCreateTask(true)}>+ Add Task</Button>
            )}
          </div>
          {tasks.length === 0
            ? <EmptyState icon="✓" title="No tasks yet" description="Add the first task to this project." />
            : <div className={styles.taskList}>{tasks.map(t => <TaskRow key={t.id} task={t} />)}</div>
          }
        </section>

        {/* Members */}
        <section>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Members <span className={styles.count}>{members.length}</span></h2>
            {canManage && (
              <Button size="sm" variant="secondary" onClick={() => setShowAddMember(true)}>+ Add</Button>
            )}
          </div>
          {members.length === 0
            ? <EmptyState icon="◎" title="No members yet" />
            : (
              <div className={styles.memberList}>
                {members.map((m) => (
                  <div key={m.userId} className={styles.memberRow}>
                    <div className={styles.memberAvatar}>
                      {(m.user?.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <div className={styles.memberInfo}>
                      <span className={styles.memberName}>{m.user?.name || 'Unknown'}</span>
                      <span className={styles.memberEmail}>{m.user?.email}</span>
                    </div>
                    <Badge value={m.user?.role || 'USER'} />
                    {canManage && (
                      <Button
                        variant="ghost" size="sm"
                        onClick={() => removeMember({ projectId: id, userId: m.userId })}
                      >
                        ✕
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )
          }
        </section>
      </div>

      <CreateTaskModal isOpen={showCreateTask} onClose={() => setShowCreateTask(false)} projectId={id} members={members} />
      <AddMemberModal isOpen={showAddMember} onClose={() => setShowAddMember(false)} projectId={id} currentMemberIds={memberIds} />
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDelete}
        title="Delete Project"
        message="This will permanently delete the project and all its tasks. Are you sure?"
        danger
      />
    </div>
  )
}
