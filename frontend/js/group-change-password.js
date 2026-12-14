
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupToken = sessionStorage.getItem("groupToken");

const changePasswordForm = document.getElementById("changePasswordForm");
const changePasswordButton = document.getElementById("changePasswordButton");
const passwordMessage = document.getElementById("passwordMessage");

if (!groupToken) {
    window.location.href = "group-login.html";
}

changePasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    passwordMessage.textContent = "";

    if (newPassword.length < 8) {
        passwordMessage.textContent = "New password must contain at least 8 characters.";
        passwordMessage.style.color = "red";
        return;
    }

    if (newPassword !== confirmPassword) {
        passwordMessage.textContent = "New passwords do not match.";
        passwordMessage.style.color = "red";
        return;
    }

    changePasswordButton.disabled = true;
    changePasswordButton.textContent = "Changing Password...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/groups/change-password`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${groupToken}`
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
            throw new Error(data.message || "Unable to change password.");
        }

        passwordMessage.textContent = data.message;
        passwordMessage.style.color = "green";

        changePasswordForm.reset();

    } catch (error) {
        passwordMessage.textContent = error.message;
        passwordMessage.style.color = "red";

    } finally {
        changePasswordButton.disabled = false;
        changePasswordButton.textContent = "Change Password";
    }
});
