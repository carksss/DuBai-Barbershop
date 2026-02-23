// Firebase configuration (same as before)
const firebaseConfig = { 
    apiKey: "AIzaSyDb8YjMKDu7ONWqFKXaf-aWJvmEKWlpT_Q",
    authDomain: "testimonialweb-8f91e.firebaseapp.com",
    databaseURL: "https://testimonialweb-8f91e-default-rtdb.firebaseio.com",
    projectId: "testimonialweb-8f91e",
    storageBucket: "testimonialweb-8f91e.firebasestorage.app",
    messagingSenderId: "1095751776996",
    appId: "1:1095751776996:web:2ba385004d7b5cefab4af1",
    measurementId: "G-R4F631EF3M"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const dbRef = firebase.database().ref('comments');

// Add a comment
function addgmail(event) {
    event.preventDefault();

    const email = document.getElementById('myEmail').value.trim();
    const rating = document.querySelector('input[name="ratings1"]:checked');
    const commentText = document.getElementById('comment-input').value.trim();

    if (!email || !rating || !commentText) {
        alert('Please fill in all fields.');
        return false;
    }

    if (!isValidEmail(email)) {
        alert('Please enter a valid email address.');
        return false;
    }

    const comment = {
        email: email,
        rating: rating.value,
        text: commentText,
        timestamp: firebase.database.ServerValue.TIMESTAMP // Use server timestamp
    };

    dbRef.push(comment).then(() => {
        alert('Comment posted successfully!');
        document.getElementById('myEmail').value = '';
        document.getElementById('comment-input').value = '';
        document.querySelectorAll('input[name="ratings1"]').forEach(input => input.checked = false);
        displayComments();
    }).catch(error => {
        console.error('Error posting comment:', error);
        alert('Error posting comment. Please try again later.');
    });
}

// Email validation
function isValidEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
}


// Display comments with filtering
function displayComments() {
    const commentsContainer = document.getElementById('comments-container');
    commentsContainer.innerHTML = '';
    const filter = document.getElementById('filterReviews').value;

    dbRef.orderByChild('rating').on('value', (snapshot) => {
        const comments = snapshot.val();
        if (!comments) {
            commentsContainer.innerHTML = '<p>No comments yet.</p>';
            return;
        }

        let commentsToDisplay = Object.values(comments);

        if (filter !== 'all') {
            commentsToDisplay = commentsToDisplay.filter(comment => comment.rating === filter);
        }

        commentsToDisplay.forEach(comment => {
            const div = document.createElement('div');
            const formattedDate = new Date(comment.timestamp).toLocaleDateString(); // Format timestamp - removed seconds

            div.innerHTML = `
                <p><strong>Email:</strong> ${comment.email}</p>
                <p><strong>Rating:</strong> ${comment.rating}</p>
                <p><strong>Date:</strong> ${formattedDate}</p>
                <p>${comment.text}</p>
                <hr>
            `;
            div.style.padding = '10px 0';
            commentsContainer.appendChild(div);
        });
    });
}

document.addEventListener('DOMContentLoaded', displayComments);