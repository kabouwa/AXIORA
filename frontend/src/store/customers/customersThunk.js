import api from "@/api/axios";
import { createAsyncThunk } from "@reduxjs/toolkit";


export const fetchCustomers = createAsyncThunk(
    "customers/index",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('customers');
            return response.data.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data) 
        }
    }
)