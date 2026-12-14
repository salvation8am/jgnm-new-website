
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const form = document.getElementById("adminLoginForm");
const message = document.getElementById("message");
const loginButton = document.getElementById("loginButton");

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "";

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Login failed."
            );
        }

        sessionStorage.setItem("adminToken", data.token);

        sessionStorage.setItem(
            "adminData",
            JSON.stringify(data.admin)
        );

        window.location.href = "admin-dashboard.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
