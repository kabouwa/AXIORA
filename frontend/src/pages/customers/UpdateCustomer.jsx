import { useParams } from "react-router-dom"

export default function UpdateCustomer() {
    const { uuid } = useParams();

    return (
        <div>UpdateCustomer : {uuid}</div>
    )
}
