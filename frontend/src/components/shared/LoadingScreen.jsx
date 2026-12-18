import { Spinner } from "react-bootstrap";

export default function LoadingScreen({ classes= '', style= {} }) {
    return (
        <div style={style} className={"min-vh-100 bg-mesh d-flex flex-column align-items-center justify-content-center gap-3 position-fixed w-100 top-0 start-0 " + classes}>
            <Spinner animation="border" variant="primary" style={{ width: "3rem", height: "3rem" }} aria-hidden="true" />

            <div className="text-center" role="status">
                <h4 className="fw-bold mb-2">AXIORA</h4>
                <p className="text-slate-500 mb-1">Chargement en cours...</p>
                <small className="text-slate-400">Veuillez patienter quelques instants.</small>
            </div>
        </div>
    )
}