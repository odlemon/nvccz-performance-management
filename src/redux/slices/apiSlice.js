import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

//const API_URL = "http://localhost:8800/api";
const API_URL = "https://ihr-server-l0pl.onrender.com/api";

const baseQuery = fetchBaseQuery({ baseUrl: API_URL });

export const apiSlice = createApi({
  baseQuery,
  tagTypes: [], 
  endpoints: (builder) => ({}),
});
  
