
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const token = sessionStorage.getItem("memberToken");

const form = document.getElementById("changePasswordForm");
const message = document.getElementById("message");
const changeButton = document.getElementById("changePasswordButton");

// Redirect if the member is not logged in
if (!token) {
    window.location.href = "member-login.html";
}

// Handle password change
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";

    const currentPassword =
        document.getElementById("currentPassword").value;

    const newPassword =
        document.getElementById("newPassword").value;

    const confirmPassword =
        document.getElementById("confirmPassword").value;

    if (newPassword.length < 8) {
        message.textContent =
            "Your new password must contain at least 8 characters.";
        message.style.color = "red";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "The new passwords do not match.";
        message.style.color = "red";
        return;
    }

    changeButton.disabled = true;
    changeButton.textContent = "Changing Password...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/change-password`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to change password."
            );
        }

        message.textContent = data.message;
        message.style.color = "green";

        form.reset();

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        changeButton.disabled = false;
        changeButton.textContent = "Change Password";
    }
});
