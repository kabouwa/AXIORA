

export default function UserAvatar({ size= 40, fontSize= 20, className, style, children}) {
    return (
        <div className={"d-flex align-items-center justify-content-center rounded-circle bg-primary bg-opacity-10 text-primary fw-bold flex-shrink-0 " + className} 
            style={{ width: `${size}px`, height: `${size}px`, fontSize: `${fontSize}px`, ...style }}>
            {children}
        </div>
    )
}