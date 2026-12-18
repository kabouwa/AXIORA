import { Placeholder } from "react-bootstrap";

export default function Skeleton({ width = "100%", height = "20px" }) {
    return (
        <Placeholder as="div" animation="glow">
            <Placeholder className="rounded" style={{ width, height }} />
        </Placeholder>
    )
}