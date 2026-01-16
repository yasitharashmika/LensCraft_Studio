import axios from 'axios';

const API_URL = "http://localhost:8080/api";

// --- AUTH APIs ---
export const loginUser = async (email, password) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, { email, password });
        return response.data; 
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const registerUser = async (userData) => {
    try {
        const response = await axios.post(`${API_URL}/auth/register`, userData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const deleteUser = async (id) => {
    try {
        const response = await axios.delete(`${API_URL}/auth/delete/${id}`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const getAllStaff = async () => {
    try {
        const response = await axios.get(`${API_URL}/auth/all`);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

// --- ORDER APIs ---
export const createOrder = async (orderData) => {
    try {
        const response = await axios.post(`${API_URL}/orders/create`, orderData);
        return response.data;
    } catch (error) {
        throw error.response ? error.response.data : { message: "Network Error" };
    }
};

export const checkAvailability = async (date) => {
    try {
        const response = await axios.get(`${API_URL}/orders/availability?date=${date}`);
        return response.data;
    } catch (error) {
        return { data: true }; 
    }
};

export const getBookedPhotographers = async (date) => {
    try {
        const response = await axios.get(`${API_URL}/orders/booked-photographers?date=${date}`);
        return response.data.data || []; 
    } catch (error) {
        return [];
    }
};

export const getAllInvoices = async () => {
    try {
        const response = await axios.get(`${API_URL}/orders/all`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getSchedule = async (photographerName) => {
    try {
        const response = await axios.get(`${API_URL}/orders/schedule?photographerName=${photographerName}`);
        return response.data;
    } catch (error) {
        return { data: [] }; 
    }
};

export const updateOrderStatus = async (orderId, status) => {
    try {
        const response = await axios.put(`${API_URL}/orders/${orderId}/status?status=${status}`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

// ✅ UPDATED: Upload function supports Progress Callback
export const uploadTaskFile = async (orderId, fileList, onProgress) => {
    try {
        const formData = new FormData();
        
        // Even if we send 1 file at a time in the queue, we treat it as a list 
        // to stay compatible with the Backend's List<MultipartFile>
        for (let i = 0; i < fileList.length; i++) {
            formData.append("files", fileList[i]);
        }

        const response = await axios.post(
            `${API_URL}/orders/${orderId}/upload`, 
            formData,
            { 
                headers: { 'Content-Type': 'multipart/form-data' },
                // Axios native progress event
                onUploadProgress: (progressEvent) => {
                    if (onProgress) onProgress(progressEvent);
                }
            }
        );
        return response.data;
    } catch (error) {
        console.error("Error uploading files", error);
        throw error;
    }
};