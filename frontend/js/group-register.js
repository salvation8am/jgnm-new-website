
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupRegisterForm = document.getElementById("groupRegisterForm");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");

groupRegisterForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const formData = new FormData(groupRegisterForm);
    const groupDetails = Object.fromEntries(formData.entries());

    if (groupDetails.password !== groupDetails.confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.style.color = "red";
        return;
    }

    if (groupDetails.password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        message.style.color = "red";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Registering...";
    message.textContent = "";

    try {
        const registerResponse = await fetch(
            `${API_BASE_URL}/api/groups/register`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(groupDetails)
            }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
            throw new Error(registerData.message || "Group registration failed.");
        }

        message.textContent = "Registration successful. Logging you in...";
        message.style.color = "green";

        const loginResponse = await fetch(
            `${API_BASE_URL}/api/groups/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    coordinatorEmail: groupDetails.coordinatorEmail,
                    password: groupDetails.password
                })
            }
        );

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
            throw new Error(
                loginData.message ||
                "Registration succeeded, but automatic login failed. Please log in."
            );
        }

        sessionStorage.setItem("groupToken", loginData.token);
        sessionStorage.setItem("groupData", JSON.stringify(loginData.group));

        message.textContent = "Registration successful. Opening group dashboard...";
        message.style.color = "green";

        window.location.href = "group-dashboard.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Register Group";
    }
});
