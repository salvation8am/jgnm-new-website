
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const message = document.getElementById("message");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

// Get the group ID from the page URL
const params = new URLSearchParams(window.location.search);
const groupId = params.get("id");

// Display a group detail
function displayValue(elementId, value) {
    document.getElementById(elementId).textContent =
        value || "Not provided";
}

// Load group details
async function loadGroupDetails() {
    if (!groupId) {
        message.textContent = "No group ID was provided.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/groups/${encodeURIComponent(groupId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load group details."
            );
        }

        const group = data.group;

        displayValue("groupId", group.groupId);
        displayValue("groupName", group.groupName);
        displayValue("groupType", group.groupType);
        displayValue("accountStatus", group.accountStatus);
        displayValue("existingMemberCount", group.existingMemberCount);

        displayValue("coordinatorName", group.coordinatorName);
        displayValue("coordinatorDateOfBirth", group.coordinatorDateOfBirth);
        displayValue("coordinatorPhone", group.coordinatorPhone);
        displayValue("coordinatorEmail", group.coordinatorEmail);

        displayValue("contactAddress", group.contactAddress);
        displayValue("state", group.state);
        displayValue("lga", group.lga);
        displayValue("ward", group.ward);
        displayValue("pollingUnit", group.pollingUnit);

        displayValue(
            "createdAt",
            group.createdAt
                ? new Date(group.createdAt).toLocaleString()
                : "Not available"
        );

        const groupLogo = document.getElementById("groupLogo");

        if (group.groupLogo) {
            groupLogo.src = group.groupLogo;
            groupLogo.style.display = "block";
        } else {
            groupLogo.style.display = "none";
        }

        message.textContent = "Group details loaded successfully.";
        message.style.color = "green";

    } catch (error) {
        console.error("Group details error:", error);

        message.textContent = error.message;
        message.style.color = "red";
    }
}

loadGroupDetails();
