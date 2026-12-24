document.getElementById("scanButton").addEventListener("click", async (event) => {
    const file = document.getElementById("labelImage").files[0];
    const status = document.getElementById("scanStatus");
    if (!file) { status.textContent = t("Choose a JPG, PNG or WEBP image."); return; }
    const button = event.currentTarget;
    button.disabled = true;
    status.textContent = t("Scanning...");
    const body = new FormData();
    body.append("image", file);
    try {
        const response = await fetch("/scan_label", { method: "POST", body });
        const result = await response.json();
        if (!result.success) throw new Error(result.message);
        const fields = { medicineName: "name", strength: "strength",
                         manufacturer: "manufacturer", expiryDate: "expiry_date" };
        for (const [id, key] of Object.entries(fields)) {
            document.getElementById(id).value = result.details[key];
        }
        status.textContent = t("Verify and edit the details, enter dosage and time, then save. Blank fields were not readable.");
    } catch (error) {
        status.textContent = t(error.message);
    } finally {
        button.disabled = false;
    }
});
