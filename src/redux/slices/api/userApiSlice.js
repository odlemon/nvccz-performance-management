import { USERS_URL } from "../../../utils/contants";
import { apiSlice } from "../apiSlice";

export const userApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    updateUser: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/profile`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    updateComment: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/comment`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    updateFeedback: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/feedback`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getFeedback: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/get/feedback`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    sendNotification: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/notify`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    deleteSnapshot: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/snapshot`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getTeamLists: builder.query({
      query: ({ search }) => ({
        url: `${USERS_URL}/get-team?search=${search}`,
        method: "GET",
        credentials: "include",
      }),
    }),

    getNotifications: builder.query({
      query: () => ({
        url: `${USERS_URL}/notifications`,
        method: "GET",
        credentials: "include",
      }),
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `${USERS_URL}/${id}`,
        method: "DELETE",
        credentials: "include",
      }),
    }),

    userAction: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    markNotiAsRead: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/read-noti?isReadType=${data.type}&id=${data?.id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    changePassword: builder.mutation({
      query: (data) => ({
        url: `${USERS_URL}/change-password`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),
  }),
});

export const {
  useUpdateUserMutation,
  useUpdateCommentMutation,
  useDeleteSnapshotMutation,
  useUpdateFeedbackMutation,
  useGetFeedbackMutation,
  useSendNotificationMutation,
  useGetTeamListsQuery,
  useDeleteUserMutation,
  useUserActionMutation,
  useChangePasswordMutation,
  useGetNotificationsQuery,
  useMarkNotiAsReadMutation,
} = userApiSlice;
