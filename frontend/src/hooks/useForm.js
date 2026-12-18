import { useRef } from "react";

const useForm = (initialData= {}) => {
    const form = useRef({ ...initialData });

    const onChange = e => {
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

    return { form, onChange, onSubmit };
}

export default useForm;