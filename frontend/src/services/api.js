import axios from 'axios';

const API_URL = "http://localhost:8080/api/auth";

export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${API_URL}/login`, { email, password });
        return response.data; 
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const registerUser = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/register`, userData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const deleteUser = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/delete/${id}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const getAllStaff = async () => {
    try {
        const response = await axios.get(`${API_URL}/all`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

// --- ORDER APIs ---

export const createOrder = async (orderData) => {
    try {
        const response = await axios.post(`${API_URL.replace('/auth', '')}/orders/create`, orderData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const checkAvailability = async (date) => {
    try {
        const response = await axios.get(`${API_URL.replace('/auth', '')}/orders/availability?date=${date}`);
        return response.data;
    } catch (error) {
        console.error("Availability check failed", error);
        return { data: true }; 
    }
};

export const getBookedPhotographers = async (date) => {
    try {
        const response = await axios.get(`${API_URL.replace('/auth', '')}/orders/booked-photographers?date=${date}`);
        return response.data.data || []; 
    } catch (error) {
        console.error("Error fetching booked photographers", error);
        return [];
    }
};

export const getAllInvoices = async () => {
    try {
        const response = await axios.get(`${API_URL.replace('/auth', '')}/orders/all`);
        return response.data;
    } catch (error) {
        console.error("Error fetching invoices", error);
        throw error;
    }
};

export const getSchedule = async (photographerName) => {
    try {
        const response = await axios.get(`${API_URL.replace('/auth', '')}/orders/schedule?photographerName=${photographerName}`);
        return response.data;
    } catch (error) {
        console.error("Error fetching schedule", error);
        return { data: [] }; 
    }
};

// ✅ NEW: Update Order Status
export const updateOrderStatus = async (orderId, status) => {
    try {
        const response = await axios.put(`${API_URL.replace('/auth', '')}/orders/${orderId}/status?status=${status}`);
        return response.data;
    } catch (error) {
        console.error("Error updating status", error);
        throw error;
    }
};

// ... existing imports

// ✅ NEW: Upload File to Backend (Local + Drive)
export const uploadTaskFile = async (orderId, file) => {
    try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await axios.post(
            `${API_URL.replace('/auth', '')}/orders/${orderId}/upload`, 
            formData,
            { headers: { 'Content-Type': 'multipart/form-data' } }
        );
        return response.data;
    } catch (error) {
        console.error("Error uploading file", error);
        throw error;
    }
};