
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const token = sessionStorage.getItem("memberToken");

const form = document.getElementById("memberProfileForm");
const message = document.getElementById("message");
const saveButton = document.getElementById("saveProfileButton");

// Redirect users who are not logged in
if (!token) {
    window.location.href = "member-login.html";
}

// Load existing member information
async function loadMemberProfile() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/me`,
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load profile.");
        }

        const member = data.member;

        document.getElementById("firstName").value =
            member.firstName || "";

        document.getElementById("middleName").value =
            member.middleName || "";

        document.getElementById("lastName").value =
            member.lastName || "";

        document.getElementById("email").value =
            member.email || "";

        document.getElementById("phone").value =
            member.phone || "";

        document.getElementById("alternativePhone").value =
            member.alternativePhone || "";

        document.getElementById("residentialAddress").value =
            member.residentialAddress || "";

        document.getElementById("occupation").value =
            member.occupation || "";

        document.getElementById("qualification").value =
            member.qualification || "";

        document.getElementById("courseOfStudy").value =
            member.courseOfStudy || "";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

        if (
            error.message.includes("Invalid") ||
            error.message.includes("Authentication") ||
            error.message.includes("active")
        ) {
            sessionStorage.removeItem("memberToken");
            sessionStorage.removeItem("memberData");

            window.location.href = "member-login.html";
        }
    }
}

// Save profile changes
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    message.textContent = "";

    const profileData = {
        firstName: document.getElementById("firstName").value.trim(),
        middleName: document.getElementById("middleName").value.trim(),
        lastName: document.getElementById("lastName").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        alternativePhone: document.getElementById("alternativePhone").value.trim(),
        residentialAddress: document.getElementById("residentialAddress").value.trim(),
        occupation: document.getElementById("occupation").value.trim(),
        qualification: document.getElementById("qualification").value.trim(),
        courseOfStudy: document.getElementById("courseOfStudy").value.trim()
    };

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/membership/profile`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(profileData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update profile.");
        }

        message.textContent = data.message;
        message.style.color = "green";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";

    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
});

// Load profile when the page opens
if (token) {
    loadMemberProfile();
}
