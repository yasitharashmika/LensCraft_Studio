import React, { createContext, useState, useEffect, useContext } from 'react';
import { uploadTaskFile } from '../services/api';

const UploadContext = createContext();

export const useUpload = () => useContext(UploadContext);

export const UploadProvider = ({ children }) => {
    // Stores the list of all files: { id, file, orderId, progress, status }
    const [fileQueue, setFileQueue] = useState([]); 
    const [showWidget, setShowWidget] = useState(false);
    
    // ✅ Config: Set to 1 to ensure strict order.
    // This allows the backend to safely name files (12_1, 12_2) without numbering conflicts.
    const CONCURRENT_LIMIT = 1; 

    // ✅ Function to start a new batch upload
    const startBatchUpload = (orderId, fileList, onSuccess) => {
        const newFiles = Array.from(fileList).map(file => ({
            id: Math.random().toString(36).substr(2, 9), // Unique ID for React keys
            file,
            orderId,
            progress: 0,
            status: 'pending', // pending -> uploading -> success/error
            onSuccessCallback: onSuccess // Function to refresh the task list (Task Card)
        }));

        // ✅ CRITICAL FIX: Replaces the queue with new files instead of appending.
        // This clears the "Previous Uploads" history from the widget.
        setFileQueue(newFiles); 
        setShowWidget(true);
    };

    // 2. The "Watcher" - Runs whenever the queue changes to start new uploads
    useEffect(() => {
        const activeUploads = fileQueue.filter(f => f.status === 'uploading').length;
        const pendingFiles = fileQueue.filter(f => f.status === 'pending');

        if (activeUploads < CONCURRENT_LIMIT && pendingFiles.length > 0) {
            // Fill available slots
            const slotsAvailable = CONCURRENT_LIMIT - activeUploads;
            const nextFiles = pendingFiles.slice(0, slotsAvailable);

            nextFiles.forEach(fileItem => {
                processUpload(fileItem);
            });
        }
    }, [fileQueue]);

    // 3. Process a Single File
    const processUpload = async (fileItem) => {
        // Set status to uploading
        updateFileStatus(fileItem.id, 'uploading', 0);

        try {
            // Call API with just this ONE file
            await uploadTaskFile(fileItem.orderId, [fileItem.file], (event) => {
                // Calculate Real-Time Progress
                const percent = Math.round((event.loaded / event.total) * 100);
                updateFileStatus(fileItem.id, 'uploading', percent);
            });

            // Mark as Success
            updateFileStatus(fileItem.id, 'success', 100);
            
            // Trigger Refresh (e.g., update "Uploaded" status on the Task Card)
            if (fileItem.onSuccessCallback) fileItem.onSuccessCallback();

        } catch (error) {
            console.error("Upload failed for", fileItem.file.name, error);
            updateFileStatus(fileItem.id, 'error', 0);
        }
    };

    // Helper to update state immutably
    const updateFileStatus = (id, status, progress) => {
        setFileQueue(prev => prev.map(item => 
            item.id === id ? { ...item, status, progress } : item
        ));
    };

    // Calculate Summary for the Header
    const summary = {
        total: fileQueue.length,
        completed: fileQueue.filter(f => f.status === 'success').length,
        uploading: fileQueue.filter(f => f.status === 'uploading').length,
        pending: fileQueue.filter(f => f.status === 'pending').length,
        errors: fileQueue.filter(f => f.status === 'error').length,
    };

    // Clear finished items
    const clearCompleted = () => {
        setFileQueue(prev => prev.filter(f => f.status === 'uploading' || f.status === 'pending'));
        // If queue is empty, hide widget
        if (summary.uploading === 0 && summary.pending === 0) setShowWidget(false);
    };

    const closeWidget = () => setShowWidget(false);

    return (
        <UploadContext.Provider value={{ startBatchUpload, fileQueue, summary, showWidget, closeWidget, clearCompleted }}>
            {children}
        </UploadContext.Provider>
    );
};