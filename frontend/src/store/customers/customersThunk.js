import api from "@/api/axios";
import { serverErrorMessage } from "@/data/constants";
import { createAsyncThunk } from "@reduxjs/toolkit";


export const fetchCustomers = createAsyncThunk(
    "customers/index",
    async (_, { rejectWithValue }) => {
        try {
            const response = await api.get('customers');
            return response.data['data'];
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? {
                message: serverErrorMessage
            });
        }
    }
)

export const fetchCustomer = createAsyncThunk(
    "customers/show",
    async (uuid, { rejectWithValue }) => {
        try {
            const response = await api.get(`customers/${uuid}`);
            return response.data['data'];
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? {
                message: serverErrorMessage
            });
        }
    }
)

export const createCustomer = createAsyncThunk(
    "customers/create",
    async (body, { rejectWithValue }) => {
        try {
            const response = await api.post('customers', body);
            return response.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? {
                message: serverErrorMessage
            });
        }
    }
)

export const updateCustomer = createAsyncThunk(
    "customers/update",
    async ({uuid, body}, { rejectWithValue }) => {        
        try {
            const response = await api.put(`customers/${uuid}`, body);
            return response.data;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? {
                message: serverErrorMessage
            });
        }
    }
)

export const deleteCustomer = createAsyncThunk(
    "customers/delete",
    async (uuid, { rejectWithValue }) => {
        try {
            const response = await api.delete(`customers/${uuid}`);
            return response.data.success;
        }catch(error) {
            return rejectWithValue(error?.response?.data ?? {
                message: serverErrorMessage
            });
        }
    }
)