import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../auth/authSlice'
import { useGetProjectsQuery, useCreateProjectMutation } from '../../app/apiService'
import {
  PageHeader, Button, Card, Badge, Modal, Input, Textarea, Select,
  EmptyState, LoadingPage, ErrorBanner, ProgressBar,
} from '../../components/ui'
import styles from './Projects.module.css'

function CreateProjectModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    name: '', description: '', startDate: '', endDate: '', status: 'PLANNED',
  })
  const [createProject, { isLoading, error }] = useCreateProjectMutation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      form.startDate = new Date(form.startDate).toISOString()
      form.endDate = new Date(form.endDate).toISOString()

      await createProject(form).unwrap()
      setForm({ name: '', description: '', startDate: '', endDate: '', status: 'PLANNED' })
      onClose()
    } catch(e) {
      console.error("Error: ", e);
    }
  }

  const serverError = error?.data?.message

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Project">
      {serverError && <ErrorBanner message={serverError} />}
      <form onSubmit={handleSubmit} className={styles.form}>
        <Input
          label="Project name"
          placeholder="e.g. Website Redesign"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          required
        />
        <Textarea
          label="Description"
          placeholder="What is this project about?"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          rows={3}
        />
        <div className={styles.row2}>
          <Input
            label="Start date"
            type="date"
            value={form.startDate}
            onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
          />
          <Input
            label="End date"
            type="date"
            value={form.endDate}
            onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
          />
        </div>
        <Select
          label="Status"
          value={form.status}
          onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
        >
          <option value="PLANNED">Planned</option>
          <option value="ACTIVE">Active</option>
          <option value="COMPLETED">Completed</option>
        </Select>
        <div className={styles.formActions}>
          <Button variant="ghost" onClick={onClose} type="button">Cancel</Button>
          <Button type="submit" loading={isLoading}>Create Project</Button>
        </div>
      </form>
    </Modal>
  )
}

const STATUS_FILTERS = ['All', 'PLANNED', 'ACTIVE', 'COMPLETED']

export default function ProjectsPage() {
  const user = useSelector(selectCurrentUser)
  const canCreate = user?.role === 'PROJECT_MANAGER' || user?.role === 'ADMIN'
  const [showCreate, setShowCreate] = useState(false)
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')

  const { data, isLoading, error } = useGetProjectsQuery()
  const projects = data?.data || []

  const filtered = projects.filter(p => {
    const matchStatus = filter === 'All' || p.status === filter
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  return (
    <div className={styles.page}>
      <PageHeader
        title="Projects"
        subtitle={`${projects.length} project${projects.length !== 1 ? 's' : ''} total`}
        action={
          canCreate && (
            <Button onClick={() => setShowCreate(true)}>+ New Project</Button>
          )
        }
      />

      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="Search projects…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className={styles.filters}>
          {STATUS_FILTERS.map(s => (
            <button
              key={s}
              className={`${styles.filterBtn} ${filter === s ? styles.filterActive : ''}`}
              onClick={() => setFilter(s)}
            >
              {s === 'All' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {isLoading && <LoadingPage />}
      {error && <ErrorBanner message="Failed to load projects" />}

      {!isLoading && !error && (
        filtered.length === 0
          ? (
            <EmptyState
              icon="◫"
              title={search ? 'No projects match' : 'No projects yet'}
              description={canCreate ? 'Create your first project to get started.' : 'No projects have been assigned to you yet.'}
              action={canCreate && <Button onClick={() => setShowCreate(true)}>Create Project</Button>}
            />
          )
          : (
            <div className={styles.grid}>
              {filtered.map((project, i) => (
                <ProjectCard key={project.id} project={project} index={i} />
              ))}
            </div>
          )
      )}

      <CreateProjectModal isOpen={showCreate} onClose={() => setShowCreate(false)} />
    </div>
  )
}

function ProjectCard({ project, index }) {
  const tasks = project.tasks || []
  const done = tasks.filter(t => t.status === 'COMPLETED').length
  const total = tasks.length
  const pct = total ? Math.round((done / total) * 100) : 0
  const members = project.members || []

  return (
    <Link
      to={`/projects/${project.id}`}
      className={styles.projectCard}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className={styles.cardTop}>
        <div className={styles.projectInitial}>
          {project.name.charAt(0).toUpperCase()}
        </div>
        <Badge value={project.status} />
      </div>

      <h3 className={styles.projectName}>{project.name}</h3>
      {project.description && (
        <p className={styles.projectDesc}>{project.description}</p>
      )}

      <div className={styles.projectMeta}>
        {project.startDate && (
          <span className={styles.metaItem}>
            📅 {new Date(project.startDate).toLocaleDateString()}
          </span>
        )}
        {project.endDate && (
          <span className={styles.metaItem}>
            🏁 {new Date(project.endDate).toLocaleDateString()}
          </span>
        )}
      </div>

      <div className={styles.progressSection}>
        <div className={styles.progressMeta}>
          <span>{done}/{total} tasks</span>
          <span>{pct}%</span>
        </div>
        <ProgressBar value={done} max={total || 1} color={pct === 100 ? 'var(--green)' : 'var(--accent)'} />
      </div>

      {members.length > 0 && (
        <div className={styles.memberPile}>
          {members.slice(0, 5).map((m, i) => (
            <div
              key={m.userId || i}
              className={styles.memberAvatar}
              title={m.user?.name}
              style={{ zIndex: 5 - i, marginLeft: i === 0 ? 0 : -8 }}
            >
              {(m.user?.name || '?').charAt(0).toUpperCase()}
            </div>
          ))}
          {members.length > 5 && (
            <div className={`${styles.memberAvatar} ${styles.memberMore}`}>
              +{members.length - 5}
            </div>
          )}
        </div>
      )}
    </Link>
  )
}
