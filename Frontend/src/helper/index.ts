export function formatToIST(dateString: string): string {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
    });
}

export function formatDateTimeLocal(date: string | Date) {
    if (!date) return "";

    const d = new Date(date);

    const pad = (n: number) => n.toString().padStart(2, "0");

    const year = d.getFullYear();
    const month = pad(d.getMonth() + 1);
    const day = pad(d.getDate());
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());

    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export const priorityBadge = (priority?: string) => {
    switch (priority) {
        case "high":
            return "bg-danger";
        case "medium":
            return "bg-warning text-dark";
        case "low":
            return "bg-success";
        default:
            return "bg-secondary";
    }
};

export const statusBadge = (status?: string) => {
    return status === "completed" ? "bg-success" : "bg-warning text-dark";
};

export const isOverdue = (date?: string | Date) => {
    if (!date) return false;
    return new Date(date) < new Date();
};
