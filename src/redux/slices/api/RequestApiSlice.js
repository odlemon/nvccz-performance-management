import { REQ_URL } from "../../../utils/contants"
import { apiSlice } from "../apiSlice"

export const requestApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    createRequest: builder.mutation({
      query: (data) => ({
        url: `${REQ_URL}/create`,
        method: "POST",
        body: data,
        credentials: "include",
      }),
    }),

    approveRequest: builder.mutation({
      query: ({ id, data }) => ({
        url: `${REQ_URL}/approve/${id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    rejectRequest: builder.mutation({
      query: ({ id, data }) => ({
        url: `${REQ_URL}/reject/${id}`,
        method: "PUT",
        body: data,
        credentials: "include",
      }),
    }),

    getRequest: builder.query({
      query: (approverId) => {
        console.log("Sending request with approverId:", approverId)
        return {
          url: `${REQ_URL}/all`,
          method: "POST", // Changed from GET to POST to support sending body
          body: { approverId }, // Send approverId in the request body
          credentials: "include",
        }
      },
    }),
  }),
})

export const { useCreateRequestMutation,
   useApproveRequestMutation,
    useRejectRequestMutation,
    useGetRequestQuery } =
requestApiSlice;
