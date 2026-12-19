// Example: 0622665544 ==> +212 622-665544
export const formatPhone = phone => phone ? `+212 ${phone.slice(1,4)}-${phone.slice(4)}` : '--';