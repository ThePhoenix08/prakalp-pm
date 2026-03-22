import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { logout, setCredentials } from '../features/auth/authSlice'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000'

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.token
    if (token) headers.set('Authorization', `Bearer ${token}`)
    return headers
  },
})

export const baseQueryWithAutoLogout = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions)
  // Auto-logout on 401
  if (result?.error?.status === 401) {
    api.dispatch(logout())
  }
  return result
}

export const api = createApi({
  reducerPath: 'api',
  baseQuery: baseQueryWithAutoLogout,
  tagTypes: ['User', 'Project', 'Task', 'Comment', 'Dashboard', 'Activity'],
  endpoints: (builder) => ({

    // ── AUTH ──────────────────────────────────────────────
    register: builder.mutation({
      query: (body) => ({
        url: '/api/auth/register',
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(body).toString(),
      }),
      transformResponse: (response, meta) => {
        const token = meta?.response?.headers.get('authorization')
        return { ...response, token: token?.replace('Bearer ', '') }
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          if (data?.token) {
            dispatch(setCredentials({ user: data.data, token: data.token }))
          }
        } catch { /* ignore */ }
      },
    }),

    login: builder.mutation({
      query: (body) => ({
        url: '/api/auth/login',
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(body).toString(),
      }),
      transformResponse: (response, meta) => {
        const token = meta?.response?.headers.get('authorization')
        return { ...response, token: token?.replace('Bearer ', '') }
      },
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled
          if (data?.token) {
            dispatch(setCredentials({ user: data.data, token: data.token }))
          }
        } catch { /* ignore */ }
      },
    }),

    logoutUser: builder.mutation({
      queryFn: async (_arg, { dispatch }) => {
        dispatch(logout())
        return { data: true }
      },
    }),

    getProfile: builder.query({
      query: () => '/api/auth/me',
      providesTags: ['User'],
    }),

    // ── ADMIN USER MANAGEMENT ─────────────────────────────
    getAllUsers: builder.query({
      query: () => '/api/auth/users',
      providesTags: ['User'],
    }),
    getUserById: builder.query({
      query: (id) => `/api/auth/users/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'User', id }],
    }),
    changeUserRole: builder.mutation({
      query: ({ id, role }) => ({
        url: `/api/auth/users/${id}/role`,
        method: 'PATCH',
        body: { role },
      }),
      invalidatesTags: ['User'],
    }),
    deleteUser: builder.mutation({
      query: (id) => ({ url: `/api/auth/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['User'],
    }),
    bulkDeleteUsers: builder.mutation({
      query: (userIds) => ({
        url: '/api/auth/bulk/users',
        method: 'DELETE',
        body: { userIds },
      }),
      invalidatesTags: ['User'],
    }),
    bulkRoleChange: builder.mutation({
      query: ({ role, userIds }) => ({
        url: '/api/auth/bulk/users/role',
        method: 'PATCH',
        body: { role, userIds },
      }),
      invalidatesTags: ['User'],
    }),

    // ── PROJECTS ──────────────────────────────────────────
    getProjects: builder.query({
      query: () => '/api/project',
      providesTags: ['Project'],
    }),
    getProjectById: builder.query({
      query: (id) => `/api/project/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Project', id }],
    }),
    createProject: builder.mutation({
      query: (body) => ({ url: '/api/project', method: 'POST', body }),
      invalidatesTags: ['Project', 'Dashboard'],
    }),
    updateProject: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/project/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => ['Project', { type: 'Project', id }, 'Dashboard'],
    }),
    deleteProject: builder.mutation({
      query: (id) => ({ url: `/api/project/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Project', 'Dashboard'],
    }),
    addMember: builder.mutation({
      query: ({ projectId, userId }) => ({
        url: `/api/project/${projectId}/members`,
        method: 'POST',
        body: { userId },
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),
    removeMember: builder.mutation({
      query: ({ projectId, userId }) => ({
        url: `/api/project/${projectId}/members/${userId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),
    bulkAddMembers: builder.mutation({
      query: ({ projectId, userIds }) => ({
        url: `/api/project/${projectId}/members/bulk`,
        method: 'POST',
        body: { userIds },
      }),
      invalidatesTags: (_r, _e, { projectId }) => [{ type: 'Project', id: projectId }],
    }),

    // ── TASKS ─────────────────────────────────────────────
    getTasks: builder.query({
      query: (params) => {
        if (!params) return '/api/tasks'
        const qs = new URLSearchParams(params).toString()
        return `/api/tasks?${qs}`
      },
      providesTags: ['Task'],
    }),
    getTaskById: builder.query({
      query: (id) => `/api/tasks/${id}`,
      providesTags: (_r, _e, id) => [{ type: 'Task', id }],
    }),
    createTask: builder.mutation({
      query: (body) => ({ url: '/api/tasks', method: 'POST', body }),
      invalidatesTags: ['Task', 'Dashboard'],
    }),
    updateTask: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/tasks/${id}`, method: 'PATCH', body }),
      invalidatesTags: (_r, _e, { id }) => ['Task', { type: 'Task', id }, 'Dashboard'],
    }),
    deleteTask: builder.mutation({
      query: (id) => ({ url: `/api/tasks/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Task', 'Dashboard'],
    }),

    // ── COMMENTS ──────────────────────────────────────────
    getTaskComments: builder.query({
      query: (taskId) => `/api/comments/task/${taskId}`,
      providesTags: (_r, _e, taskId) => [{ type: 'Comment', id: taskId }],
    }),
    createComment: builder.mutation({
      query: (body) => ({ url: '/api/comments', method: 'POST', body }),
      invalidatesTags: (_r, _e, { taskId }) => [{ type: 'Comment', id: taskId }],
    }),
    deleteComment: builder.mutation({
      query: (id) => ({ url: `/api/comments/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Comment'],
    }),
    updateComment: builder.mutation({
      query: ({ id, text }) => ({
        url: `/api/comments/${id}`,
        method: 'PATCH',
        body: { text },
      }),
      invalidatesTags: ['Comment'],
    }),

    // ── DASHBOARD ─────────────────────────────────────────
    // Every role  →  GET /api/dashboard/me
    // Returns: { totalTasks, completedTasks, pendingTasks }
    getUserDashboard: builder.query({
      query: () => '/api/dashboard/me',
      providesTags: ['Dashboard'],
    }),

    // Admin only  →  GET /api/dashboard/admin
    // Returns: { totalUsers, totalProjects, totalTasks, completedTasks }
    getAdminDashboard: builder.query({
      query: () => '/api/dashboard/admin',
      providesTags: ['Dashboard'],
    }),

    // PM + Admin  →  GET /api/dashboard/project/:projectId
    // Returns: { totalTasks, completedTasks, pendingTasks, inProgressTasks,
    //            overdueTasks, tasksByPriority, myTasks, completionRate }
    getProjectDashboard: builder.query({
      query: (projectId) => `/api/dashboard/project/${projectId}`,
      providesTags: (_r, _e, projectId) => [{ type: 'Dashboard', id: `PROJECT_${projectId}` }],
    }),

    // PM + Admin  →  GET /api/dashboard/project/:projectId/team
    // Returns: [{ userId, totalTasks, completedTasks }]
    getTeamPerformance: builder.query({
      query: (projectId) => `/api/dashboard/project/${projectId}/team`,
      providesTags: (_r, _e, projectId) => [{ type: 'Dashboard', id: `TEAM_${projectId}` }],
    }),

    // ── ACTIVITY ──────────────────────────────────────────
    getActivity: builder.query({
      query: ({ entity, entityId }) => `/api/activity/${entity}/${entityId}`,
      providesTags: ['Activity'],
    }),
  }),
})

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutUserMutation,
  useGetProfileQuery,
  useGetAllUsersQuery,
  useGetUserByIdQuery,
  useChangeUserRoleMutation,
  useDeleteUserMutation,
  useBulkDeleteUsersMutation,
  useBulkRoleChangeMutation,
  useGetProjectsQuery,
  useGetProjectByIdQuery,
  useCreateProjectMutation,
  useUpdateProjectMutation,
  useDeleteProjectMutation,
  useAddMemberMutation,
  useRemoveMemberMutation,
  useBulkAddMembersMutation,
  useGetTasksQuery,
  useGetTaskByIdQuery,
  useCreateTaskMutation,
  useUpdateTaskMutation,
  useDeleteTaskMutation,
  useGetTaskCommentsQuery,
  useCreateCommentMutation,
  useDeleteCommentMutation,
  useUpdateCommentMutation,
  useGetUserDashboardQuery,
  useGetAdminDashboardQuery,
  useGetProjectDashboardQuery,
  useGetTeamPerformanceQuery,
  useGetActivityQuery,
} = api