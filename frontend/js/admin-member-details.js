
const API_BASE_URL = "https://jgnm-new-website.onrender.com";

const adminToken = sessionStorage.getItem("adminToken");

const message = document.getElementById("message");

if (!adminToken) {
    window.location.replace("admin-login.html");
}

// Get member ID from the page URL
const params = new URLSearchParams(window.location.search);
const memberId = params.get("id");

// Display member information safely
function displayValue(elementId, value) {
    document.getElementById(elementId).textContent =
        value || "Not provided";
}

// Load member details
async function loadMemberDetails() {
    if (!memberId) {
        message.textContent = "No member ID was provided.";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/admin/members/${encodeURIComponent(memberId)}`,
            {
                headers: {
                    "Authorization": `Bearer ${adminToken}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load member details."
            );
        }

        const member = data.member;

        displayValue("membershipId", member.membershipId);
        displayValue("firstName", member.firstName);
        displayValue("middleName", member.middleName);
        displayValue("lastName", member.lastName);
        displayValue("gender", member.gender);

        displayValue(
            "dateOfBirth",
            member.dateOfBirth
                ? new Date(member.dateOfBirth).toLocaleDateString()
                : "Not provided"
        );

        displayValue("phone", member.phone);
        displayValue("alternativePhone", member.alternativePhone);
        displayValue("email", member.email);
        displayValue("residentialAddress", member.residentialAddress);

        displayValue("occupation", member.occupation);
        displayValue("qualification", member.qualification);
        displayValue("courseOfStudy", member.courseOfStudy);
        displayValue("membershipCategory", member.membershipCategory);

        displayValue("state", member.state);
        displayValue("lga", member.lga);
        displayValue("ward", member.ward);
        displayValue("pollingUnit", member.pollingUnit);

        displayValue("accountStatus", member.accountStatus);

        displayValue(
            "createdAt",
            member.createdAt
                ? new Date(member.createdAt).toLocaleString()
                : "Not available"
        );

        const memberPhoto = document.getElementById("memberPhoto");

        if (member.photograph) {
            memberPhoto.src = member.photograph;
            memberPhoto.style.display = "block";
        } else {
            memberPhoto.style.display = "none";
        }

        message.textContent = "Member details loaded successfully.";
        message.style.color = "green";

    } catch (error) {
        console.error("Member details error:", error);

        message.textContent = error.message;
        message.style.color = "red";
    }
}

loadMemberDetails();
