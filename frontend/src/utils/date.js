export const formatDate = (date, {
    day= "numeric",
    month= "long",
    year= "numeric"
}= {}) => {
    if (!date) return "Non renseigné";

    return new Date(date).toLocaleDateString("fr-FR", {
        day, month, year    
    });
};