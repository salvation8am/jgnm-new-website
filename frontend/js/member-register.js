
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const registerForm = document.getElementById("memberRegisterForm");
const submitButton = document.getElementById("submitButton");
const message = document.getElementById("message");

registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    message.textContent = "";

    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const dateOfBirth = document.getElementById("dateOfBirth").value;
    const agreement = document.getElementById("agreement").checked;

    // Check password
    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.style.color = "red";
        return;
    }

    if (password.length < 8) {
        message.textContent = "Password must contain at least 8 characters.";
        message.style.color = "red";
        return;
    }

    // Check adult eligibility
    const birthDate = new Date(dateOfBirth + "T00:00:00");
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();

    const birthdayHasPassed =
        today.getMonth() > birthDate.getMonth() ||
        (
            today.getMonth() === birthDate.getMonth() &&
            today.getDate() >= birthDate.getDate()
        );

    if (!birthdayHasPassed) {
        age--;
    }

    if (age < 18) {
        message.textContent = "Registration is available only to individuals aged 18 and above.";
        message.style.color = "red";
        return;
    }

    if (!agreement) {
        message.textContent = "Please confirm the registration declaration.";
        message.style.color = "red";
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting Registration...";
    message.style.color = "blue";
    message.textContent = "Please wait while your registration is being processed.";

    try {
        // Submit registration
        const formData = new FormData(registerForm);

        const registerResponse = await fetch(
            `${API_BASE_URL}/api/membership/register`,
            {
                method: "POST",
                body: formData
            }
        );

        const registerData = await registerResponse.json();

        if (!registerResponse.ok) {
            throw new Error(registerData.message || "Registration failed.");
        }

        message.textContent = "Registration successful. Logging you in...";
        message.style.color = "green";

        // Automatically log in the newly registered member
        const email = document.getElementById("email").value.trim();

        const loginResponse = await fetch(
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

        const loginData = await loginResponse.json();

        if (!loginResponse.ok) {
            throw new Error(
                "Registration succeeded, but automatic login failed. Please log in manually."
            );
        }

        // Store member login information
        sessionStorage.setItem("memberToken", loginData.token);

        sessionStorage.setItem(
            "memberData",
            JSON.stringify(loginData.member)
        );

        // Open member dashboard
        window.location.href = "member-dashboard.html";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Registration";
    }
});

window.togglePassword = function (inputId, button) {
    const passwordInput = document.getElementById(inputId);

    if (!passwordInput) {
        console.error("Password field not found:", inputId);
        return;
    }

    if (passwordInput.type === "password") {
        passwordInput.type = "text";
        button.textContent = "Hide";
    } else {
        passwordInput.type = "password";
        button.textContent = "Show";
    }
};
