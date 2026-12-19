import { useState } from "react";


export const useSuccessMessages = (initialState= {}) => {
    const [successMessages, setSuccessMessages] = useState(initialState);

    const toggleSuccessMessage = (key, show) => {
        setSuccessMessages(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                show
            }
        }));
    };

    const showSuccessMessage = key => toggleSuccessMessage(key, true);
    const hideSuccessMessage = key => toggleSuccessMessage(key, false);

    return { successMessages, showSuccessMessage, hideSuccessMessage};
}