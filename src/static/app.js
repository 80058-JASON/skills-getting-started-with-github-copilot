document.addEventListener('DOMContentLoaded', () => {
  const activitiesGrid = document.getElementById('activities-grid');
  const activitySelect = document.getElementById('activity');
  const signupForm = document.getElementById('signup-form');
  const messageDiv = document.getElementById('message');

  // Function to fetch activities from API
  async function fetchActivities() {
    try {
      const response = await fetch('/activities');
      const activities = await response.json();

      // Clear existing activities grid
      activitiesGrid.innerHTML = '';
      activitySelect.innerHTML = '';

      // Populate activities grid
      Object.entries(activities).forEach(([name, details]) => {
        const card = createActivityCard(name, details);
        activitiesGrid.appendChild(card);

        // Add option to select dropdown
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        activitySelect.appendChild(option);
      });
    } catch (error) {
      showMessage('Failed to load activities. Please try again later.', 'error');
    }
  }

  // Function to create activity card
  function createActivityCard(name, details) {
    const card = document.createElement('div');
    card.className = 'activity-card';

    const title = document.createElement('h4');
    title.textContent = name;
    card.appendChild(title);

    const description = document.createElement('p');
    description.textContent = details.description;
    card.appendChild(description);

    const schedule = document.createElement('p');
    schedule.innerHTML = `<strong>Schedule:</strong> ${details.schedule}`;
    card.appendChild(schedule);

    const maxParticipants = document.createElement('p');
    maxParticipants.innerHTML = `<strong>Max Participants:</strong> ${details.max_participants}`;
    card.appendChild(maxParticipants);

    // Participants section showing students signed up for this activity
    const participantsSection = document.createElement('div');
    participantsSection.className = 'participants-section';

    const participantsTitle = document.createElement('h5');
    participantsTitle.textContent = 'Participants';
    participantsSection.appendChild(participantsTitle);

    if (details.participants && details.participants.length > 0) {
      const participantsList = document.createElement('ul');
      participantsList.className = 'participants-list';

      details.participants.forEach(participant => {
        const participantItem = document.createElement('li');
        participantItem.textContent = participant;

        const deleteButton = document.createElement('button');
        deleteButton.textContent = '\u00d7';
        deleteButton.className = 'delete-participant-btn';
        deleteButton.title = `Remove ${participant}`;
        deleteButton.addEventListener('click', () => unregisterParticipant(name, participant));
        participantItem.appendChild(deleteButton);

        participantsList.appendChild(participantItem);
      });

      participantsSection.appendChild(participantsList);
    } else {
      const noParticipants = document.createElement('p');
      noParticipants.textContent = 'No participants yet';
      participantsSection.appendChild(noParticipants);
    }

    card.appendChild(participantsSection);

    const signupButton = document.createElement('button');
    signupButton.textContent = 'Sign up';
    signupButton.addEventListener('click', () => {
      activitySelect.value = name;
      document.getElementById('email').focus();
    });
    card.appendChild(signupButton);

    return card;
  }

  // Function to remove a participant from an activity
  async function unregisterParticipant(activityName, email) {
    try {
      const response = await fetch(`/activities/${encodeURIComponent(activityName)}/participants?email=${encodeURIComponent(email)}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await fetchActivities();
      } else {
        const error = await response.json();
        showMessage(error.detail || 'Failed to remove participant', 'error');
      }
    } catch (error) {
      showMessage('Failed to remove participant. Please try again.', 'error');
    }
  }

  // Handle signup form submission
  signupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const activityName = activitySelect.value;
    const email = document.getElementById('email').value;

    try {
      const response = await fetch(`/activities/${encodeURIComponent(activityName)}/signup?email=${encodeURIComponent(email)}`, {
        method: 'POST'
      });

      if (response.ok) {
        const data = await response.json();
        showMessage(data.message, 'success');
        signupForm.reset();
        await fetchActivities();
      } else {
        const error = await response.json();
        showMessage(error.detail || 'Failed to sign up', 'error');
      }
    } catch (error) {
      showMessage('Failed to sign up. Please try again.', 'error');
    }
  });

  // Function to show messages
  function showMessage(message, type) {
    messageDiv.textContent = message;
    messageDiv.className = type;
    messageDiv.style.display = 'block';

    // Hide message after 5 seconds
    setTimeout(() => {
      messageDiv.style.display = 'none';
    }, 5000);
  }

  // Load activities on page load
  fetchActivities();
});
