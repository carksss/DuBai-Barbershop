const firebaseConfig = {
    apiKey: "AIzaSyCIFxxLZl8v7bCVtyNsI7Qohi9F6k0zMIw",
    authDomain: "testingweb-14d6e.firebaseapp.com",
    databaseURL: "https://testingweb-14d6e-default-rtdb.firebaseio.com",
    projectId: "testingweb-14d6e",
    storageBucket: "testingweb-14d6e.appspot.com",
    messagingSenderId: "279636696331",
    appId: "1:279636696331:web:583b49fec4bb5d443a560e"
};

firebase.initializeApp(firebaseConfig);
const reservationFormDB = firebase.database().ref("reservationForm");

function resetForm() {
    // Reset all input fields
    document.getElementById('username').value = '';
    document.getElementById('mydate').value = '';
    document.getElementById('selectedBarber').innerHTML = '<span>No barber selected</span>';

    // Uncheck radio buttons
    const radios = document.querySelectorAll('input[name="meridiem1"]');
    radios.forEach(radio => radio.checked = false);

    // Reset time options visibility
    const timeSelect = document.getElementById('timeSelect');
    timeSelect.value = '';
    updateTimeOptions();
}

function confirmAction() {
    // Get input values
    const email = document.getElementById('username').value.trim();
    const time = document.getElementById('timeSelect').value.trim();
    const date = document.getElementById('mydate').value.trim();
    const barberDisplay = document.getElementById('selectedBarber').innerText.trim();
    const barberName = barberDisplay.includes('Selected Barber:') ? barberDisplay.split(':')[1].trim() : '';

    const morningSelected = document.getElementById('morning').checked;
    const afternoonSelected = document.getElementById('afternoon').checked;
    const meridiem = morningSelected ? 'AM' : 'PM';

    // Validate Gmail address
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    if (!gmailRegex.test(email)) {
        alert("Please enter a valid Gmail address.");
        return;
    }
    if (!date) {
        alert("Please select a date.");
        return;
    }
    if (!time || time === 'Select Time') {
        alert("Please select a time.");
        return;
    }
    if (!barberName) {
        alert("Please select a barber.");
        return;
    }
    if (!morningSelected && !afternoonSelected) {
        alert("Please select AM or PM.");
        return;
    }

    // Get the selected service
    const serviceSelect = document.querySelector('.service1 select');
    const selectedService = serviceSelect.value;

    if (!selectedService) {
        alert("Please select a service.");
        return;
    }

    // Create reservation object, including the service
    const reservation = {
        email: email, // Changed from "name" to "email"
        time: time + meridiem,
        date: date,
        barber: barberName,
        service: selectedService
    };

    reservationFormDB.push(reservation)
        .then(() => {
            alert("Reservation submitted successfully!");
            resetForm();
        })
        .catch((error) => {
            console.error("Error writing reservation to Firebase:", error);
            alert("Error submitting reservation. Please try again later.");
        });
}

// Function to open the barber popup
function openBarberPopup() {
    const barberPopup = document.getElementById('barberPopup');
    barberPopup.style.display = 'block'; // Show the popup
}

// Function to close the barber popup
function closeBarberPopup() {
    const barberPopup = document.getElementById('barberPopup');
    barberPopup.style.display = 'none'; // Hide the popup
}

function selectBarber(element, barberName) {
    // Update the barber name display
    const barberDisplay = document.getElementById('selectedBarber');
    barberDisplay.innerHTML = `<span>Selected Barber: ${barberName}</span>`;

    // Close the popup after selection
    closeBarberPopup();
}

// Function to update the time options based on AM/PM selection and booked times
function updateTimeOptions() {
    const morningRadio = document.getElementById('morning');
    const afternoonRadio = document.getElementById('afternoon');
    const timeSelect = document.getElementById('timeSelect');

    // Fetch reservations from Firebase
    reservationFormDB.once('value', (snapshot) => {
        const reservations = snapshot.val();
        const selectedDate = document.getElementById('mydate').value;

        // Collect booked times for the selected date
        const bookedTimes = [];
        if (reservations && selectedDate) {
            for (const key in reservations) {
                const reservation = reservations[key];
                if (reservation.date === selectedDate) {
                    bookedTimes.push(reservation.time); // Store booked times
                }
            }
        }

        const options = timeSelect.options;

        // Initially hide all options (both morning and afternoon)
        for (let i = 0; i < options.length; i++) {
            options[i].style.display = 'none';
        }

        // If AM is selected, show only morning options and check for availability
        if (morningRadio.checked) {
            for (let i = 0; i < options.length; i++) {
                const option = options[i];
                if (
                    option.classList.contains('morning_op') && // Check if it's a morning option
                    !bookedTimes.includes(option.value + 'AM') // Check if it's not booked
                ) {
                    option.style.display = 'block'; // Show available morning options
                }
            }
        } 
        // If PM is selected, show only afternoon options and check for availability
        else if (afternoonRadio.checked) {
            for (let i = 0; i < options.length; i++) {
                const option = options[i];
                if (
                    option.classList.contains('afternoon_op') && // Check if it's an afternoon option
                    !bookedTimes.includes(option.value + 'PM') // Check if it's not booked
                ) {
                    option.style.display = 'block'; // Show available afternoon options
                }
            }
        }
    });
}

// Add event listener to update time options when the date changes
document.getElementById('mydate').addEventListener('change', updateTimeOptions);

// Disable backdating and prevent Sundays from being selected
function disableBackDatesAndSundays() {
    const today = new Date();
    const dateInput = document.getElementById('mydate');
    
    // Set the min date as today (disallow past dates)
    dateInput.setAttribute('min', today.toISOString().split('T')[0]);

    // Prevent selecting Sundays
    dateInput.addEventListener('input', function() {
        const selectedDate = new Date(dateInput.value);
        if (selectedDate.getDay() === 0) { // Sunday (getDay() returns 0 for Sunday)
            alert("Sundays are not available for reservation.");
            dateInput.value = ''; // Reset the date field if Sunday is selected
        }
    });
}

document.addEventListener('DOMContentLoaded', function () {
    const morningRadio = document.getElementById('morning');
    const afternoonRadio = document.getElementById('afternoon');

    // Add event listeners for AM/PM radio buttons
    morningRadio.addEventListener('change', updateTimeOptions);
    afternoonRadio.addEventListener('change', updateTimeOptions);

    // Initialize the time options based on initial state
    updateTimeOptions(); 
    
    // Disable backdating and prevent Sundays from being selected
    disableBackDatesAndSundays();
});