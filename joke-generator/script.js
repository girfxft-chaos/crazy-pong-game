// Elements
const jokeText = document.getElementById('jokeText');
const jokeType = document.getElementById('jokeType');
const getJokeBtn = document.getElementById('getJokeBtn');
const copyBtn = document.getElementById('copyBtn');
const shareBtn = document.getElementById('shareBtn');
const counter = document.getElementById('counter');
const loading = document.getElementById('loading');

let jokeCount = 0;
let currentJoke = '';

// API endpoint
const API_URL = 'https://official-joke-api.appspot.com/random_joke';

// Get a random joke from the API
async function fetchJoke() {
    try {
        // Show loading state
        loading.classList.add('show');
        getJokeBtn.disabled = true;
        jokeText.textContent = 'Loading...';

        // Fetch from API
        const response = await fetch(API_URL);
        
        if (!response.ok) {
            throw new Error('Failed to fetch joke');
        }

        const data = await response.json();
        
        // Hide loading state
        loading.classList.remove('show');
        getJokeBtn.disabled = false;

        // Display joke based on type
        if (data.type === 'knock-knock') {
            // Knock-knock jokes have setup and punchline
            currentJoke = `${data.setup}\n\n${data.punchline}`;
        } else {
            // Other jokes have setup and punchline too
            currentJoke = `${data.setup}\n\n${data.punchline}`;
        }

        // Update display
        jokeText.textContent = currentJoke;
        jokeType.textContent = `Type: ${data.type.toUpperCase()} | Category: ${data.category || 'General'}`;
        
        // Update counter
        jokeCount++;
        counter.textContent = jokeCount;

        // Re-enable buttons
        copyBtn.disabled = false;
        shareBtn.disabled = false;

    } catch (error) {
        console.error('Error fetching joke:', error);
        jokeText.textContent = '❌ Oops! Could not load a joke. Please check your internet connection and try again.';
        jokeType.textContent = '';
        loading.classList.remove('show');
        getJokeBtn.disabled = false;
    }
}

// Copy joke to clipboard
function copyJoke() {
    if (!currentJoke) {
        alert('No joke to copy! Get a joke first.');
        return;
    }

    navigator.clipboard.writeText(currentJoke).then(() => {
        // Show success feedback
        const originalText = copyBtn.textContent;
        copyBtn.textContent = '✓ Copied!';
        copyBtn.style.background = '#4caf50';
        copyBtn.style.color = 'white';

        setTimeout(() => {
            copyBtn.textContent = originalText;
            copyBtn.style.background = '';
            copyBtn.style.color = '';
        }, 2000);
    }).catch(() => {
        alert('Failed to copy joke to clipboard');
    });
}

// Share joke
function shareJoke() {
    if (!currentJoke) {
        alert('No joke to share! Get a joke first.');
        return;
    }

    // Check if Web Share API is available
    if (navigator.share) {
        navigator.share({
            title: '😂 Check out this joke!',
            text: currentJoke,
            url: window.location.href
        }).catch(err => console.log('Share cancelled:', err));
    } else {
        // Fallback: Create shareable links
        const encodedJoke = encodeURIComponent(currentJoke);
        
        // Create a simple share menu
        const shareUrl = `https://twitter.com/intent/tweet?text=${encodedJoke}%20😂`;
        
        const menu = confirm(
            `Share on Twitter?\n\n"${currentJoke.substring(0, 50)}..."\n\nClick OK to open Twitter, or Cancel to copy the link.`
        );
        
        if (menu) {
            window.open(shareUrl, '_blank');
        } else {
            copyJoke();
        }
    }
}

// Event listeners
getJokeBtn.addEventListener('click', fetchJoke);
copyBtn.addEventListener('click', copyJoke);
shareBtn.addEventListener('click', shareJoke);

// Load a joke on page load
window.addEventListener('load', () => {
    fetchJoke();
});

// Allow Enter key to get new joke
document.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !getJokeBtn.disabled) {
        fetchJoke();
    }
});
