
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const groupToken = sessionStorage.getItem("groupToken");

const groupProfileForm = document.getElementById("groupProfileForm");
const saveProfileButton = document.getElementById("saveProfileButton");
const profileMessage = document.getElementById("profileMessage");

if (!groupToken) {
    window.location.href = "group-login.html";
} else {
    loadGroupProfile();
}

// Load existing group information
async function loadGroupProfile() {
    try {
        const response = await fetch(
            `${API_BASE_URL}/api/groups/me`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${groupToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to load group profile.");
        }

        const group = data.group;

        document.getElementById("groupName").value = group.groupName || "";
        document.getElementById("groupType").value = group.groupType || "";
        document.getElementById("coordinatorName").value = group.coordinatorName || "";
        document.getElementById("coordinatorEmail").value = group.coordinatorEmail || "";
        document.getElementById("coordinatorPhone").value = group.coordinatorPhone || "";
        document.getElementById("contactAddress").value = group.contactAddress || "";

    } catch (error) {
        profileMessage.textContent = error.message;
        profileMessage.style.color = "red";

        if (
            error.message.includes("Invalid or expired token") ||
            error.message.includes("not active") ||
            error.message.includes("not found")
        ) {
            sessionStorage.removeItem("groupToken");
            sessionStorage.removeItem("groupData");

            setTimeout(() => {
                window.location.href = "group-login.html";
            }, 2000);
        }
    }
}

// Save updated group information
groupProfileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    saveProfileButton.disabled = true;
    saveProfileButton.textContent = "Saving Changes...";

    profileMessage.textContent = "";

    const updatedProfile = {
        groupName: document.getElementById("groupName").value.trim(),
        groupType: document.getElementById("groupType").value.trim(),
        coordinatorName: document.getElementById("coordinatorName").value.trim(),
        coordinatorPhone: document.getElementById("coordinatorPhone").value.trim(),
        contactAddress: document.getElementById("contactAddress").value.trim()
    };

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/groups/profile`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${groupToken}`
                },
                body: JSON.stringify(updatedProfile)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Unable to update group profile.");
        }

        profileMessage.textContent = data.message;
        profileMessage.style.color = "green";

        const savedGroup = data.group;

        sessionStorage.setItem(
            "groupData",
            JSON.stringify(savedGroup)
        );

    } catch (error) {
        profileMessage.textContent = error.message;
        profileMessage.style.color = "red";

    } finally {
        saveProfileButton.disabled = false;
        saveProfileButton.textContent = "Save Changes";
    }
});
