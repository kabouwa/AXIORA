import { useCallback, useRef, useState } from "react";
import { useDispatch } from "react-redux";

const useForm = (initialData= {}, errorsReducer= null) => {
    const dispatch = useDispatch();

    const originalData = useRef({ ...initialData });
    const form = useRef({ ...initialData });
    const [isDirty, setIsDirty] = useState(false);

    const setForm = useCallback(data => {
        originalData.current = { ...data };
        form.current = { ...data };
        setIsDirty(false);
    }, []);

    const onChange = e => {
        if (errorsReducer !== null) {
            dispatch(errorsReducer());
        }
        
        const { type, name, value, checked } = e.target;
        switch (type) {
            case 'checkbox':
                form.current[name] = checked;
                break;
            default:
                form.current[name] = value?.trim();
        }

        setIsDirty(
            Object.keys(form.current).some(
                key => form.current[key] !== originalData.current[key]
            )
        )

    }

    const onSubmit = callback => e => {
        e.preventDefault();
        callback({ ...form.current });
    }

    return { form, setForm, isDirty, onChange, onSubmit };
}

export default useForm;