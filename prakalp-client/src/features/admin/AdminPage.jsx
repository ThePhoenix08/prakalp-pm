import { useState } from 'react'
import {
  useGetAllUsersQuery, useChangeUserRoleMutation,
  useDeleteUserMutation, useBulkDeleteUsersMutation, useBulkRoleChangeMutation,
} from '../../app/apiService'
import {
  PageHeader, Button, Badge, Select, EmptyState, LoadingPage,
  ErrorBanner, StatsCard, ConfirmDialog,
} from '../../components/ui'
import styles from './Admin.module.css'

const ROLES = ['USER', 'PROJECT_MANAGER', 'ADMIN']

export default function AdminPage() {
  const { data, isLoading, error } = useGetAllUsersQuery()
  const [changeRole] = useChangeUserRoleMutation()
  const [deleteUser] = useDeleteUserMutation()
  const [bulkDelete] = useBulkDeleteUsersMutation()
  const [bulkRoleChange] = useBulkRoleChangeMutation()

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [selected, setSelected] = useState([])
  const [bulkRole, setBulkRole] = useState('USER')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false)

  const users = data?.data || []

  const filtered = users.filter(u => {
    const matchRole = roleFilter === 'All' || u.role === roleFilter
    const matchSearch =
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase())
    return matchRole && matchSearch
  })

  const stats = {
    total: users.length,
    admins: users.filter(u => u.role === 'ADMIN').length,
    managers: users.filter(u => u.role === 'PROJECT_MANAGER').length,
    members: users.filter(u => u.role === 'USER').length,
  }

  const toggleSelect = (id) => {
    setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])
  }
  const toggleAll = () => {
    setSelected(s => s.length === filtered.length ? [] : filtered.map(u => u.id))
  }

  const handleRoleChange = async (id, role) => {
    await changeRole({ id, role }).unwrap()
  }

  const handleDelete = async () => {
    await deleteUser(deleteTarget).unwrap()
    setDeleteTarget(null)
  }

  const handleBulkDelete = async () => {
    await bulkDelete(selected).unwrap()
    setSelected([])
    setShowBulkDeleteConfirm(false)
  }

  const handleBulkRole = async () => {
    await bulkRoleChange({ role: bulkRole, userIds: selected }).unwrap()
    setSelected([])
  }

  return (
    <div className={styles.page}>
      <PageHeader
        title="Admin Panel"
        subtitle="Manage users, roles, and system settings"
      />

      {/* Stats */}
      <div className={styles.statsGrid}>
        <StatsCard label="Total Users" value={stats.total} icon="◈" accent="var(--accent)" />
        <StatsCard label="Admins" value={stats.admins} icon="⚙" accent="var(--purple)" />
        <StatsCard label="Managers" value={stats.managers} icon="◫" accent="var(--yellow)" />
        <StatsCard label="Members" value={stats.members} icon="◎" accent="var(--green)" />
      </div>

      {/* Toolbar */}
      <div className={styles.toolbar}>
        <input
          className={styles.searchInput}
          placeholder="Search by name or email…"
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className={styles.roleFilters}>
          {['All', ...ROLES].map(r => (
            <button
              key={r}
              className={`${styles.filterBtn} ${roleFilter === r ? styles.filterActive : ''}`}
              onClick={() => setRoleFilter(r)}
            >
              {r === 'All' ? 'All' : r === 'PROJECT_MANAGER' ? 'Manager' : r.charAt(0) + r.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Bulk actions */}
      {selected.length > 0 && (
        <div className={styles.bulkBar}>
          <span className={styles.bulkCount}>{selected.length} selected</span>
          <div className={styles.bulkActions}>
            <Select value={bulkRole} onChange={e => setBulkRole(e.target.value)}>
              <option value="USER">Member</option>
              <option value="PROJECT_MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </Select>
            <Button size="sm" onClick={handleBulkRole}>Set Role</Button>
            <Button variant="danger" size="sm" onClick={() => setShowBulkDeleteConfirm(true)}>
              Delete Selected
            </Button>
          </div>
        </div>
      )}

      {isLoading && <LoadingPage />}
      {error && <ErrorBanner message="Failed to load users" />}

      {!isLoading && !error && (
        filtered.length === 0
          ? <EmptyState icon="◎" title="No users found" />
          : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={selected.length === filtered.length && filtered.length > 0}
                        onChange={toggleAll}
                      />
                    </th>
                    <th className={styles.th}>User</th>
                    <th className={styles.th}>Role</th>
                    <th className={styles.th}>Joined</th>
                    <th className={styles.th}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(u => (
                    <tr key={u.id} className={`${styles.tr} ${selected.includes(u.id) ? styles.trSelected : ''}`}>
                      <td className={styles.td}>
                        <input
                          type="checkbox"
                          className={styles.checkbox}
                          checked={selected.includes(u.id)}
                          onChange={() => toggleSelect(u.id)}
                        />
                      </td>
                      <td className={styles.td}>
                        <div className={styles.userCell}>
                          <div className={styles.userAvatar}>
                            {(u.name || '?').charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className={styles.userName}>{u.name}</div>
                            <div className={styles.userEmail}>{u.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className={styles.td}>
                        <select
                          className={styles.roleSelect}
                          value={u.role}
                          onChange={e => handleRoleChange(u.id, e.target.value)}
                        >
                          {ROLES.map(r => (
                            <option key={r} value={r}>
                              {r === 'PROJECT_MANAGER' ? 'Manager' : r.charAt(0) + r.slice(1).toLowerCase()}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className={styles.td}>
                        <span className={styles.dateText}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className={styles.td}>
                        <Button
                          variant="danger" size="sm"
                          onClick={() => setDeleteTarget(u.id)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
      )}

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="This will permanently delete the user. Are you sure?"
        danger
      />
      <ConfirmDialog
        isOpen={showBulkDeleteConfirm}
        onClose={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
        title={`Delete ${selected.length} Users`}
        message="This will permanently delete all selected users. This cannot be undone."
        danger
      />
    </div>
  )
}
