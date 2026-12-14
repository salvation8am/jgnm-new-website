
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const form = document.getElementById("changePasswordForm");
const message = document.getElementById("message");
const changePasswordButton = document.getElementById("changePasswordButton");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    message.textContent = "";

    if (newPassword.length < 12) {
        message.textContent =
            "Your new password must contain at least 12 characters.";

        message.style.color = "red";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent =
            "The new passwords do not match.";

        message.style.color = "red";
        return;
    }

    if (currentPassword === newPassword) {
        message.textContent =
            "Your new password must be different from your current password.";

        message.style.color = "red";
        return;
    }

    changePasswordButton.disabled = true;
    changePasswordButton.textContent = "Changing Password...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/change-password`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${adminToken}`
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Password change failed."
            );
        }

        message.textContent = data.message;
        message.style.color = "green";

        form.reset();

        // End the current admin session after password change
        sessionStorage.removeItem("adminToken");
        sessionStorage.removeItem("adminData");

        setTimeout(() => {
            window.location.href = "admin-login.html";
        }, 2000);

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        changePasswordButton.disabled = false;
        changePasswordButton.textContent = "Change Password";
    }
});
