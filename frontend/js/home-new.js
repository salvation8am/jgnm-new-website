
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
        mainNav.classList.toggle("active");

        const isExpanded = mainNav.classList.contains("active");

        menuToggle.setAttribute("aria-expanded", isExpanded);
        menuToggle.textContent = isExpanded ? "✕" : "☰";
    });

    // Close the menu after clicking a navigation link
    mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰";
        });
    });
}


// JGNM CONTACT FORM
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitButton = contactForm.querySelector('button[type="submit"]');
        const originalText = submitButton.textContent;

        let status = document.getElementById("contactStatus");

        if (!status) {
            status = document.createElement("p");
            status.id = "contactStatus";
            contactForm.appendChild(status);
        }

        const formData = {
            name: document.getElementById("contactName").value.trim(),
            email: document.getElementById("contactEmail").value.trim(),
            phone: document.getElementById("contactPhone").value.trim(),
            message: document.getElementById("contactMessage").value.trim()
        };

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";
        status.textContent = "Sending your message...";

        try {
            const response = await fetch("https://jgnm-new-website.onrender.com/api/contact/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Message could not be sent.");
            }

            status.textContent = result.message;
            contactForm.reset();

        } catch (error) {
            status.textContent = error.message || "Unable to send your message.";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
}


// JGNM 2027 ELECTION COUNTDOWN

function updateElectionCountdown() {
    const elections = [
        {
            date: new Date("2027-01-16T00:00:00+01:00"),
            days: "presDays",
            hours: "presHours",
            minutes: "presMinutes",
            seconds: "presSeconds",
            status: "presStatus"
        },
        {
            date: new Date("2027-02-06T00:00:00+01:00"),
            days: "govDays",
            hours: "govHours",
            minutes: "govMinutes",
            seconds: "govSeconds",
            status: "govStatus"
        }
    ];

    elections.forEach((election) => {
        const now = new Date();
        const difference = election.date.getTime() - now.getTime();

        const statusElement = document.getElementById(election.status);

        if (difference <= 0) {
            document.getElementById(election.days).textContent = "00";
            document.getElementById(election.hours).textContent = "00";
            document.getElementById(election.minutes).textContent = "00";
            document.getElementById(election.seconds).textContent = "00";

            statusElement.textContent =
                difference > -60000
                    ? "Election day has arrived!"
                    : "Election date has passed.";

            return;
        }

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / (1000 * 60)) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        document.getElementById(election.days).textContent =
            String(days).padStart(2, "0");

        document.getElementById(election.hours).textContent =
            String(hours).padStart(2, "0");

        document.getElementById(election.minutes).textContent =
            String(minutes).padStart(2, "0");

        document.getElementById(election.seconds).textContent =
            String(seconds).padStart(2, "0");

        statusElement.textContent = "Time remaining until election day";
    });
}

updateElectionCountdown();
setInterval(updateElectionCountdown, 1000);


// JGNM AUTOMATIC PHOTO GALLERY

const galleryTrack = document.getElementById("galleryTrack");
const galleryPrev = document.getElementById("galleryPrev");
const galleryNext = document.getElementById("galleryNext");
const galleryDots = document.getElementById("galleryDots");

if (galleryTrack && galleryPrev && galleryNext && galleryDots) {

    const gallerySlides = galleryTrack.querySelectorAll(".gallery-slide");

    let currentGalleryIndex = 0;
    let galleryInterval;

    // Create navigation dots
    gallerySlides.forEach((slide, index) => {
        const dot = document.createElement("button");

        dot.className = "gallery-dot";
        dot.setAttribute("aria-label", `Go to photo ${index + 1}`);

        dot.addEventListener("click", () => {
            showGallerySlide(index);
            restartGalleryTimer();
        });

        galleryDots.appendChild(dot);
    });

    const dots = galleryDots.querySelectorAll(".gallery-dot");

    // Display selected photo
    function showGallerySlide(index) {

        currentGalleryIndex =
            (index + gallerySlides.length) % gallerySlides.length;

        galleryTrack.style.transform =
            `translateX(-${currentGalleryIndex * 100}%)`;

        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle(
                "active",
                dotIndex === currentGalleryIndex
            );
        });
    }

    // Next photo
    function nextGallerySlide() {
        showGallerySlide(currentGalleryIndex + 1);
    }

    // Previous photo
    function previousGallerySlide() {
        showGallerySlide(currentGalleryIndex - 1);
    }

    // Automatic sliding every 4 seconds
    function startGalleryTimer() {
        galleryInterval = setInterval(nextGallerySlide, 4000);
    }

    function restartGalleryTimer() {
        clearInterval(galleryInterval);
        startGalleryTimer();
    }

    galleryNext.addEventListener("click", () => {
        nextGallerySlide();
        restartGalleryTimer();
    });

    galleryPrev.addEventListener("click", () => {
        previousGallerySlide();
        restartGalleryTimer();
    });

    showGallerySlide(0);
    startGalleryTimer();
}


// JGNM ELECTION CAMPAIGN BANNER SLIDER

const campaignTrack = document.getElementById("campaignTrack");
const campaignPrev = document.getElementById("campaignPrev");
const campaignNext = document.getElementById("campaignNext");
const campaignDots = document.getElementById("campaignDots");

if (campaignTrack && campaignPrev && campaignNext && campaignDots) {

    const campaignSlides =
        campaignTrack.querySelectorAll(".campaign-slide");

    let currentCampaignIndex = 0;
    let campaignInterval;

    // Create navigation dots
    campaignSlides.forEach((slide, index) => {
        const dot = document.createElement("button");

        dot.className = "campaign-dot";
        dot.setAttribute("aria-label", `Go to banner ${index + 1}`);

        dot.addEventListener("click", () => {
            showCampaignSlide(index);
            restartCampaignTimer();
        });

        campaignDots.appendChild(dot);
    });

    const dots = campaignDots.querySelectorAll(".campaign-dot");

    // Display selected banner
    function showCampaignSlide(index) {

        currentCampaignIndex =
            (index + campaignSlides.length) % campaignSlides.length;

        campaignTrack.style.transform =
            `translateX(-${currentCampaignIndex * 100}%)`;

        dots.forEach((dot, dotIndex) => {
            dot.classList.toggle(
                "active",
                dotIndex === currentCampaignIndex
            );
        });
    }

    // Move to next banner
    function nextCampaignSlide() {
        showCampaignSlide(currentCampaignIndex + 1);
    }

    // Move to previous banner
    function previousCampaignSlide() {
        showCampaignSlide(currentCampaignIndex - 1);
    }

    // Automatic sliding every 4 seconds
    function startCampaignTimer() {
        campaignInterval =
            setInterval(nextCampaignSlide, 4000);
    }

    function restartCampaignTimer() {
        clearInterval(campaignInterval);
        startCampaignTimer();
    }

    campaignNext.addEventListener("click", () => {
        nextCampaignSlide();
        restartCampaignTimer();
    });

    campaignPrev.addEventListener("click", () => {
        previousCampaignSlide();
        restartCampaignTimer();
    });

    showCampaignSlide(0);
    startCampaignTimer();
}

