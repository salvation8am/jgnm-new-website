
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Logging in...";
    loginMessage.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/login`,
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
            throw new Error(data.message || "Login failed.");
        }

        sessionStorage.setItem("memberToken", data.token);
        sessionStorage.setItem(
            "memberData",
            JSON.stringify(data.member)
        );

        loginMessage.textContent = "Login successful. Opening dashboard...";

       window.location.href = "member-dashboard.html";

    } catch (error) {
        loginMessage.textContent = error.message;
        loginMessage.style.color = "red";

    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Login";
    }
});
