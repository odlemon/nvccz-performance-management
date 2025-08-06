import { MET_URL } from "../../../utils/contants"
import { apiSlice } from "../apiSlice"

export const metricApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({

    getMetric: builder.query({
        query: () => ({
          url: `${MET_URL}/get`,
          method: "GET",
          credentials: "include",
        }),
      }),

      getPercent: builder.query({
        query: () => ({
          url: `${MET_URL}/perc`,
          method: "GET",
          credentials: "include",
        }),
      }),
  }),
})

export const { 
    useGetMetricQuery, useGetPercentQuery } =
metricApiSlice;
