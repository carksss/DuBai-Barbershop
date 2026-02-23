// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCIFxxLZl8v7bCVtyNsI7Qohi9F6k0zMIw",
  authDomain: "testingweb-14d6e.firebaseapp.com",
  databaseURL: "https://testingweb-14d6e-default-rtdb.firebaseio.com",
  projectId: "testingweb-14d6e",
  storageBucket: "testingweb-14d6e.appspot.com",
  messagingSenderId: "279636696331",
  appId: "1:279636696331:web:583b49fec4bb5d443a560e",
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const reservationFormDB = firebase.database().ref("reservationForm");

// Load reservations into the table
let reservationsData = {}; // Store data globally

function loadReservations() {
  reservationFormDB.on("value", (snapshot) => {
    reservationsData = snapshot.val() || {}; // Cache data
    displayReservations(reservationsData);
  });
}

// Display reservations in the table
function displayReservations(data) {
  const tableBody = document.querySelector("#adminTable tbody");
  tableBody.innerHTML = ""; // Clear table before rendering

  for (const id in data) {
    const reservation = data[id];
    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${reservation.email}</td>
      <td>${reservation.date}</td>
      <td>${reservation.time}</td>
      <td>${reservation.service}</td>
      <td>${reservation.barber}</td> <!-- Added barber column -->
      <td>
        <button onclick="deleteReservation('${id}')">Delete</button>
      </td>
    `;

    tableBody.appendChild(row);
  }
}


// Search by Email
function searchByEmail() {
  const searchValue = document.getElementById("searchEmail").value.toLowerCase();
  const filteredData = {};

  for (const id in reservationsData) {
    if (reservationsData[id].email.toLowerCase().includes(searchValue)) {
      filteredData[id] = reservationsData[id];
    }
  }

  displayReservations(filteredData);
}

// Sort reservations based on selected option
function sortReservations() {
  const sortOption = document.getElementById("sortOptions").value;
  let sortedData;

  if (sortOption === "latest") {
    // Sort by latest date (descending)
    sortedData = Object.entries(reservationsData).sort((a, b) => {
      return new Date(b[1].date) - new Date(a[1].date);
    });
  } else if (sortOption === "oldest") {
    // Sort by oldest date (ascending)
    sortedData = Object.entries(reservationsData).sort((a, b) => {
      return new Date(a[1].date) - new Date(b[1].date);
    });
  } else if (sortOption === "service") {
    // Sort alphabetically by service
    sortedData = Object.entries(reservationsData).sort((a, b) => {
      return a[1].service.localeCompare(b[1].service);
    });
  }

  const sortedObj = Object.fromEntries(sortedData);
  displayReservations(sortedObj);
}


// Delete a reservation
function deleteReservation(id) {
  if (confirm("Are you sure you want to delete this reservation?")) {
    reservationFormDB.child(id).remove()
      .then(() => alert("Reservation deleted successfully"))
      .catch((error) => alert("Error deleting reservation: " + error.message));
  }
}

// Load reservations on page load
document.addEventListener("DOMContentLoaded", loadReservations);  