import { useCallback, useRef } from "react";
import { useDispatch } from "react-redux";

const useForm = (initialData= {}, errorsReducer= null) => {
    const form = useRef({ ...initialData });
    const dispatch = useDispatch();

    const setForm = useCallback(data => {
        form.current = { ...data };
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
    }

    const onSubmit = callback => e => {
        e.preventDefault();
        callback({ ...form.current });
    }

    return { form, setForm, onChange, onSubmit };
}

export default useForm;