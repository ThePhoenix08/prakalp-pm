import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '../auth/authSlice'
import {
  useGetUserDashboardQuery,
  useGetAdminDashboardQuery,
  useGetProjectDashboardQuery,
  useGetTeamPerformanceQuery,
  useGetProjectsQuery,
  useGetAllUsersQuery,
} from '../../app/apiService'
import {
  PageHeader, StatsCard, Card, Badge, ProgressBar,
  LoadingPage, ErrorBanner, EmptyState,
} from '../../components/ui'
import styles from './Dashboard.module.css'

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 1 — My Tasks (every role: /api/dashboard/me)
// data: { totalTasks, completedTasks, pendingTasks }
// ─────────────────────────────────────────────────────────────────────────────
function MyTasksSection({ user }) {
  const { data, isLoading, error } = useGetUserDashboardQuery()

  if (isLoading) return <SectionSkeleton />
  if (error) return <ErrorBanner message="Failed to load your task stats" />

  const d = data?.data || {}
  const total = d.totalTasks ?? 0
  const completed = d.completedTasks ?? 0
  const pending = d.pendingTasks ?? 0
  const inProgress = total - completed - pending
  const pct = total ? Math.round((completed / total) * 100) : 0

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div className={styles.sectionLabel}>
          <span className={styles.sectionDot} style={{ background: 'var(--accent)' }} />
          My Tasks
        </div>
        <Link to="/tasks" className={styles.sectionLink}>View all →</Link>
      </div>

      <div className={styles.statsRow}>
        <StatsCard label="Total Assigned" value={total}     icon="◈" accent="var(--accent)" />
        <StatsCard label="Completed"      value={completed} icon="◉" accent="var(--green)" />
        <StatsCard label="Pending"        value={pending}   icon="◌" accent="var(--yellow)" />
        <StatsCard label="In Progress"    value={Math.max(0, inProgress)} icon="◎" accent="var(--purple)" />
      </div>

      {total > 0 && (
        <Card className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <span className={styles.progressLabel}>Completion rate</span>
            <span className={styles.progressPct} style={{ color: pct === 100 ? 'var(--green)' : 'var(--accent-light)' }}>
              {pct}%
            </span>
          </div>
          <ProgressBar value={completed} max={total} color={pct === 100 ? 'var(--green)' : 'var(--accent)'} />
        </Card>
      )}

      {total === 0 && (
        <EmptyState icon="✓" title="All clear!" description="No tasks have been assigned to you yet." />
      )}
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 2 — Project Dashboard + Team Performance (PM + ADMIN)
// User picks a project from their project list; data fetched per project
// /api/dashboard/project/:id  &  /api/dashboard/project/:id/team
// ─────────────────────────────────────────────────────────────────────────────
function ProjectSection({ allUsers }) {
  const { data: projectsData, isLoading: loadingProjects } = useGetProjectsQuery()
  const projects = projectsData?.data || []

  const [selectedId, setSelectedId] = useState(null)

  // Once projects load, auto-select the first one
  const activeId = selectedId ?? projects[0]?.id ?? null

  const { data: dashData, isLoading: loadingDash, error: dashError } =
    useGetProjectDashboardQuery(activeId, { skip: !activeId })

  const { data: teamData, isLoading: loadingTeam } =
    useGetTeamPerformanceQuery(activeId, { skip: !activeId })

  if (loadingProjects) return <SectionSkeleton />

  if (projects.length === 0) {
    return (
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionLabel}>
            <span className={styles.sectionDot} style={{ background: 'var(--yellow)' }} />
            Project Dashboard
          </div>
        </div>
        <EmptyState icon="◫" title="No projects yet" description="Create a project to see its dashboard." />
      </section>
    )
  }

  const d = dashData?.data || {}
  const team = teamData?.data || []

  const selectedProject = projects.find(p => p.id === activeId)

  const PRIORITY_COLORS = { LOW: 'var(--green)', MEDIUM: 'var(--yellow)', HIGH: 'var(--red)' }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div className={styles.sectionLabel}>
          <span className={styles.sectionDot} style={{ background: 'var(--yellow)' }} />
          Project Dashboard
        </div>
        <div className={styles.projectPickerWrap}>
          <select
            className={styles.projectPicker}
            value={activeId || ''}
            onChange={e => setSelectedId(e.target.value)}
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          {selectedProject && (
            <Badge value={selectedProject.status} />
          )}
        </div>
      </div>

      {loadingDash
        ? <SectionSkeleton rows={1} />
        : dashError
          ? <ErrorBanner message="Failed to load project dashboard" />
          : (
            <>
              {/* Project stats grid */}
              <div className={styles.statsRow}>
                <StatsCard label="Total Tasks"    value={d.totalTasks ?? 0}      icon="◈" accent="var(--accent)" />
                <StatsCard label="Completed"      value={d.completedTasks ?? 0}  icon="◉" accent="var(--green)" />
                <StatsCard label="In Progress"    value={d.inProgressTasks ?? 0} icon="◎" accent="var(--yellow)" />
                <StatsCard label="Pending"        value={d.pendingTasks ?? 0}    icon="◌" accent="var(--purple)" />
              </div>

              {/* Second row: overdue + completion rate */}
              <div className={styles.detailRow}>
                <Card className={styles.completionCard}>
                  <div className={styles.progressHeader}>
                    <span className={styles.progressLabel}>Completion rate</span>
                    <span
                      className={styles.progressPct}
                      style={{ color: (d.completionRate ?? 0) === 100 ? 'var(--green)' : 'var(--accent-light)' }}
                    >
                      {d.completionRate ?? 0}%
                    </span>
                  </div>
                  <ProgressBar
                    value={d.completedTasks ?? 0}
                    max={d.totalTasks || 1}
                    color={(d.completionRate ?? 0) === 100 ? 'var(--green)' : 'var(--accent)'}
                  />
                  {(d.overdueTasks ?? 0) > 0 && (
                    <p className={styles.overdueNote}>
                      ⚠ {d.overdueTasks} overdue task{d.overdueTasks !== 1 ? 's' : ''}
                    </p>
                  )}
                </Card>

                <Card className={styles.priorityCard}>
                  <p className={styles.priorityTitle}>Tasks by Priority</p>
                  {d.tasksByPriority && Object.entries(d.tasksByPriority).map(([level, count]) => (
                    <div key={level} className={styles.priorityRow}>
                      <span className={styles.priorityLabel} style={{ color: PRIORITY_COLORS[level] }}>
                        {level}
                      </span>
                      <div className={styles.priorityBarWrap}>
                        <div
                          className={styles.priorityBar}
                          style={{
                            width: d.totalTasks ? `${Math.round((count / d.totalTasks) * 100)}%` : '0%',
                            background: PRIORITY_COLORS[level],
                          }}
                        />
                      </div>
                      <span className={styles.priorityCount}>{count}</span>
                    </div>
                  ))}
                </Card>
              </div>
            </>
          )
      }

      {/* Team Performance */}
      <div className={styles.teamSection}>
        <p className={styles.subHeading}>Team Performance</p>
        {loadingTeam
          ? <div className={styles.loadingText}>Loading team data…</div>
          : team.length === 0
            ? <p className={styles.emptyTeam}>No team members assigned to this project.</p>
            : (
              <div className={styles.teamGrid}>
                {team.map(member => {
                  const memberUser = allUsers.find(u => u.id === member.userId)
                  const memberPct = member.totalTasks
                    ? Math.round((member.completedTasks / member.totalTasks) * 100)
                    : 0
                  return (
                    <div key={member.userId} className={styles.memberCard}>
                      <div className={styles.memberTop}>
                        <div className={styles.memberAvatar}>
                          {(memberUser?.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.memberInfo}>
                          <span className={styles.memberName}>{memberUser?.name || 'Unknown'}</span>
                          <span className={styles.memberRole}>{memberUser?.role === 'PROJECT_MANAGER' ? 'Manager' : memberUser?.role || 'Member'}</span>
                        </div>
                        <span className={styles.memberPct} style={{ color: memberPct === 100 ? 'var(--green)' : 'var(--text-2)' }}>
                          {memberPct}%
                        </span>
                      </div>
                      <ProgressBar
                        value={member.completedTasks}
                        max={member.totalTasks || 1}
                        color={memberPct === 100 ? 'var(--green)' : 'var(--accent)'}
                      />
                      <div className={styles.memberStats}>
                        <span>{member.totalTasks} tasks</span>
                        <span>{member.completedTasks} done</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
        }
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION 3 — System Overview (ADMIN only: /api/dashboard/admin)
// data: { totalUsers, totalProjects, totalTasks, completedTasks }
// ─────────────────────────────────────────────────────────────────────────────
function AdminSection() {
  const { data, isLoading, error } = useGetAdminDashboardQuery()

  if (isLoading) return <SectionSkeleton rows={1} />
  if (error) return <ErrorBanner message="Failed to load system stats" />

  const d = data?.data || {}
  const completionPct = d.totalTasks
    ? Math.round((d.completedTasks / d.totalTasks) * 100)
    : 0

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div className={styles.sectionLabel}>
          <span className={styles.sectionDot} style={{ background: 'var(--purple)' }} />
          System Overview
        </div>
        <Link to="/admin" className={styles.sectionLink}>Manage users →</Link>
      </div>

      <div className={styles.statsRow}>
        <StatsCard label="Total Users"    value={d.totalUsers ?? 0}    icon="◈" accent="var(--purple)" />
        <StatsCard label="Projects"       value={d.totalProjects ?? 0} icon="◫" accent="var(--accent)" />
        <StatsCard label="Total Tasks"    value={d.totalTasks ?? 0}    icon="◉" accent="var(--yellow)" />
        <StatsCard label="Completed"      value={d.completedTasks ?? 0} icon="◎" accent="var(--green)" />
      </div>

      {(d.totalTasks ?? 0) > 0 && (
        <Card className={styles.progressCard}>
          <div className={styles.progressHeader}>
            <span className={styles.progressLabel}>Platform-wide task completion</span>
            <span className={styles.progressPct} style={{ color: completionPct === 100 ? 'var(--green)' : 'var(--accent-light)' }}>
              {completionPct}%
            </span>
          </div>
          <ProgressBar value={d.completedTasks ?? 0} max={d.totalTasks} color="var(--purple)" />
        </Card>
      )}
    </section>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Skeleton placeholder for loading states
// ─────────────────────────────────────────────────────────────────────────────
function SectionSkeleton({ rows = 2 }) {
  return (
    <div className={styles.skeleton}>
      <div className={`${styles.skeletonLine} ${styles.skeletonTitle}`} />
      <div className={styles.statsRow}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className={styles.skeletonCard} />
        ))}
      </div>
      {rows > 1 && <div className={`${styles.skeletonLine} ${styles.skeletonBar}`} />}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Root Dashboard Page
// ─────────────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const user = useSelector(selectCurrentUser)
  const isAdmin = user?.role === 'ADMIN'
  const isPM = user?.role === 'PROJECT_MANAGER'
  const canSeeProjectDash = isPM || isAdmin

  // Pre-fetch users for team member name resolution (PM + Admin only)
  const { data: usersData } = useGetAllUsersQuery(undefined, { skip: !canSeeProjectDash })
  const allUsers = usersData?.data || []

  const greetings = {
    ADMIN: { emoji: '⚙', sub: 'Full system overview, project dashboards & your tasks.' },
    PROJECT_MANAGER: { emoji: '📊', sub: 'Monitor your projects, team performance & your tasks.' },
    USER: { emoji: '👋', sub: "Here's what's on your plate today." },
  }
  const g = greetings[user?.role] || greetings.USER

  return (
    <div className={styles.page}>
      <PageHeader
        title="Dashboard"
        subtitle={
          isAdmin
            ? 'System · Projects · My Tasks'
            : isPM
              ? 'Projects · My Tasks'
              : 'My Tasks'
        }
      />

      {/* Greeting banner */}
      <div className={styles.greeting}>
        <span className={styles.greetEmoji}>{g.emoji}</span>
        <div>
          <h2 className={styles.greetName}>
            {isAdmin ? 'Admin view' : `Hey, ${user?.name?.split(' ')[0]}!`}
          </h2>
          <p className={styles.greetSub}>{g.sub}</p>
        </div>
        <div className={styles.greetRole}>
          <Badge value={user?.role || 'USER'} />
        </div>
      </div>

      <div className={styles.sections}>
        {/* SECTION 3 — Admin stats: shown only to ADMIN, at the top for full picture */}
        {isAdmin && <AdminSection />}

        {/* SECTION 2 — Project dashboard: PM and Admin */}
        {canSeeProjectDash && <ProjectSection allUsers={allUsers} />}

        {/* SECTION 1 — My tasks: everyone always gets this */}
        <MyTasksSection user={user} />
      </div>
    </div>
  )
}