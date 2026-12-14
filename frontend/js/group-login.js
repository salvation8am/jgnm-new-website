
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupLoginForm = document.getElementById("groupLoginForm");
const groupLoginButton = document.getElementById("groupLoginButton");
const groupLoginMessage = document.getElementById("groupLoginMessage");

groupLoginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const coordinatorEmail = document
        .getElementById("coordinatorEmail")
        .value.trim();

    const password = document.getElementById("password").value;

    groupLoginButton.disabled = true;
    groupLoginButton.textContent = "Logging in...";
    groupLoginMessage.textContent = "";

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/groups/login`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    coordinatorEmail,
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Group login failed.");
        }

        sessionStorage.setItem("groupToken", data.token);

        sessionStorage.setItem(
            "groupData",
            JSON.stringify(data.group)
        );

        groupLoginMessage.textContent =
            "Login successful. Opening group dashboard...";

        groupLoginMessage.style.color = "green";

        window.location.href = "group-dashboard.html";

    } catch (error) {
        groupLoginMessage.textContent = error.message;
        groupLoginMessage.style.color = "red";

    } finally {
        groupLoginButton.disabled = false;
        groupLoginButton.textContent = "Login";
    }
});
