/**
 * app.js — College Event Registration Portal
 *
 * This is the main (and only) JavaScript file for the frontend.
 * The main component/entry point is the App object, as required by the spec.
 *
 * Structure:
 *  - API: handles all HTTP requests to the backend
 *  - Auth: manages login, logout, and token storage
 *  - UI: helper functions for rendering
 *  - App: the main application object (entry point, required by spec)
 */

// =============================================
// CONFIGURATION
// =============================================

// The base URL for all API calls
// Change this if your backend runs on a different port
const BASE_URL = 'http://localhost:3000/api';

// =============================================
// API MODULE
// All backend communication lives here.
// Every function is async and uses fetch().
// Every call is wrapped in try-catch.
// =============================================

const API = {
  /**
   * Makes an authenticated HTTP request to the backend.
   * "Authenticated" means it includes the JWT token in the Authorization header.
   *
   * @param {string} endpoint - e.g. '/events'
   * @param {string} method   - 'GET', 'POST', etc.
   * @param {object} body     - Optional request body (for POST requests)
   * @returns {object}        - The JSON response from the backend
   * @throws {Error}          - If the response is not OK (4xx or 5xx)
   */
  async request(endpoint, method = 'GET', body = null) {
    // Retrieve the stored token from localStorage
    const token = localStorage.getItem('token');

    // Build the request options
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',  // Always tell the server we're sending JSON
      }
    };

    // If we have a token, add it to the Authorization header
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    // If there's a body (e.g. POST data), stringify it to JSON
    if (body) {
      options.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, options);

      // Parse the JSON response body
      const data = await response.json();

      // If the status code is 4xx or 5xx, throw an error
      // The error message comes from our backend's JSON response
      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      return data;
    } catch (error) {
      // Re-throw the error so the caller can handle it
      throw error;
    }
  },

  // --- Auth endpoints ---

  login(username, password) {
    return this.request('/auth/login', 'POST', { username, password });
  },

  // --- Event endpoints ---

  getEvents() {
    return this.request('/events');
  },

  createEvent(eventData) {
    return this.request('/events', 'POST', eventData);
  },

  getEventRegistrations(eventId) {
    return this.request(`/events/${eventId}/registrations`);
  },

  // --- Registration endpoints ---

  registerForEvent(eventId) {
    return this.request('/register', 'POST', { eventId });
  },

  getMyRegistrations() {
    return this.request('/register/my');
  }
};

// =============================================
// AUTH MODULE
// Manages the current user session.
// We store the JWT token in localStorage.
// =============================================

const Auth = {
  /**
   * Saves the login data (token + user info) to localStorage.
   * localStorage persists across page refreshes.
   */
  save(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  /** Removes all auth data — effectively logs the user out */
  clear() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  /** Returns the current user object, or null if not logged in */
  getUser() {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  },

  /** Returns true if a token exists (user is logged in) */
  isLoggedIn() {
    return !!localStorage.getItem('token');
  }
};

// =============================================
// UI HELPERS
// Small utility functions for showing/hiding
// elements and displaying notifications.
// =============================================

const UI = {
  /** Show an element (remove 'hidden' class) */
  show(id) {
    document.getElementById(id)?.classList.remove('hidden');
  },

  /** Hide an element (add 'hidden' class) */
  hide(id) {
    document.getElementById(id)?.classList.add('hidden');
  },

  /** Show an error message inside a specific element */
  showError(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
  },

  /** Hide a message element */
  hideMsg(id) {
    document.getElementById(id)?.classList.add('hidden');
  },

  /** Show a success message */
  showSuccess(id, message) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = message;
    el.classList.remove('hidden');
  },

  /**
   * Shows a toast notification at the bottom of the screen.
   * Automatically disappears after 3 seconds.
   *
   * @param {string} message - Text to show
   * @param {string} type    - 'success' or 'error'
   */
  toast(message, type = 'success') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type}`;   // sets color class
    toast.classList.remove('hidden');

    // Auto-hide after 3 seconds
    setTimeout(() => {
      toast.classList.add('hidden');
    }, 3000);
  },

  /**
   * Formats a date string for display.
   * Converts e.g. "2026-07-10T00:00:00.000Z" to "July 10, 2026"
   */
  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  },

  /**
   * Determines the capacity color class based on fill percentage.
   * This implements the spec requirement:
   *   < 50%      → green
   *   50% - 79%  → amber
   *   >= 80%     → red
   */
  getCapacityClass(filled, total) {
    const pct = total === 0 ? 0 : (filled / total) * 100;
    if (pct >= 80) return 'red';
    if (pct >= 50) return 'amber';
    return 'green';
  }
};

// =============================================
// APP — MAIN APPLICATION OBJECT
// Named "App" as required by the spec.
// Contains all the view-rendering and
// event-handling logic.
// =============================================

const App = {

  // Called once when the page loads
  init() {
    this.setupEventListeners();

    // If user is already logged in (token exists), skip login screen
    if (Auth.isLoggedIn()) {
      this.showApp();
    }
  },

  // ---- Setup all DOM event listeners ----
  setupEventListeners() {
    // Login form submission
    document.getElementById('login-form').addEventListener('submit', (e) => {
      e.preventDefault();   // Prevent page reload
      this.handleLogin();
    });

    // Logout button
    document.getElementById('logout-btn').addEventListener('click', () => {
      this.handleLogout();
    });

    // Tab switching — all tab buttons share the same logic
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.switchTab(btn.dataset.tab);
      });
    });

    // Create event form
    document.getElementById('create-event-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleCreateEvent();
    });

    // Close registrations panel
    document.getElementById('close-panel-btn').addEventListener('click', () => {
      UI.hide('registrations-panel');
    });
  },

  // ---- LOGIN ----
  async handleLogin() {
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    // Clear any previous error
    UI.hideMsg('login-error');

    if (!username || !password) {
      UI.showError('login-error', 'Please enter your username and password.');
      return;
    }

    // Disable button to prevent double-submit
    const btn = document.getElementById('login-btn');
    btn.disabled = true;
    btn.textContent = 'Logging in...';

    try {
      const data = await API.login(username, password);

      // Save token and user info
      Auth.save(data.token, data.user);

      // Show the main app
      this.showApp();

    } catch (error) {
      UI.showError('login-error', error.message || 'Login failed. Please check your credentials.');
    } finally {
      // Always re-enable the button, whether success or failure
      btn.disabled = false;
      btn.textContent = 'Log In';
    }
  },

  // ---- LOGOUT ----
  handleLogout() {
    Auth.clear();

    // Reset login form
    document.getElementById('login-form').reset();

    // Clear all content containers so no stale data from this session
    // bleeds into the next user's session
    document.getElementById('admin-events-list').innerHTML = '';
    document.getElementById('student-events-list').innerHTML = '';
    document.getElementById('my-registrations-list').innerHTML = '';
    document.getElementById('registrations-list').innerHTML = '';

    // Hide main app, show login page
    UI.hide('app');
    UI.hide('registrations-panel');
    UI.show('login-page');
  },

  // ---- SHOW THE MAIN APP ----
  showApp() {
    const user = Auth.getUser();
    if (!user) {
      this.handleLogout();
      return;
    }

    // Update the navbar with user info
    document.getElementById('nav-user-name').textContent = user.name;
    const badge = document.getElementById('nav-role-badge');
    badge.textContent = user.role;
    badge.className = `role-badge ${user.role}`;

    // Show/hide elements based on role
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.add('hidden');
    });
    // Admin sees admin tabs; student sees student tabs
    if (user.role === 'admin') {
      document.getElementById('tab-btn-admin-events').classList.remove('hidden');
      document.getElementById('tab-btn-create-event').classList.remove('hidden');
    } else {
      document.getElementById('tab-btn-student-events').classList.remove('hidden');
      document.getElementById('tab-btn-my-registrations').classList.remove('hidden');
    }

    // Hide login page, show app
    UI.hide('login-page');
    UI.show('app');

    // Load the default view for this role
    if (user.role === 'admin') {
      this.switchTab('admin-events');
    } else {
      this.switchTab('student-events');
    }
  },

  // ---- TAB SWITCHING ----
  switchTab(tabName) {
    // Remove active class from all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active-tab');
    });

    // Add active class to the clicked tab button
    const activeBtn = document.getElementById(`tab-btn-${tabName}`);
    if (activeBtn) activeBtn.classList.add('active-tab');

    // Hide all tab content panels
    ['tab-admin-events', 'tab-create-event', 'tab-student-events', 'tab-my-registrations'].forEach(id => {
      document.getElementById(id).classList.add('hidden');
    });

    // Show the selected tab's content
    UI.show(`tab-${tabName}`);

    // Load fresh data for the tab we just switched to
    switch (tabName) {
      case 'admin-events':
        this.loadAdminEvents();
        break;
      case 'create-event':
        // Just clear the form when switching to create tab
        document.getElementById('create-event-form').reset();
        UI.hideMsg('create-event-error');
        UI.hideMsg('create-event-success');
        break;
      case 'student-events':
        this.loadStudentEvents();
        break;
      case 'my-registrations':
        this.loadMyRegistrations();
        break;
    }
  },

  // ====================================
  // ADMIN VIEWS
  // ====================================

  async loadAdminEvents() {
    const container = document.getElementById('admin-events-list');
    container.innerHTML = '<div class="loading">Loading events...</div>';

    try {
      const events = await API.getEvents();

      if (events.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No events yet. Create one using the "Create Event" tab.</p></div>';
        return;
      }

      // Build the HTML for all event cards
      container.innerHTML = events.map(event => this.renderAdminEventCard(event)).join('');

      // Attach click handlers for "View Registrations" buttons
      // We do this after rendering because the buttons didn't exist before
      container.querySelectorAll('.view-registrations-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.openRegistrationsPanel(btn.dataset.eventId, btn.dataset.eventName);
        });
      });

    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p>Error loading events: ${error.message}</p></div>`;
    }
  },

  /**
   * Renders a single event card for the admin dashboard.
   * Includes the capacity bar with color coding.
   */
  renderAdminEventCard(event) {
    const count = event.registrationCount || 0;
    const capacity = event.capacity;
    const pct = capacity > 0 ? Math.round((count / capacity) * 100) : 0;
    const colorClass = UI.getCapacityClass(count, capacity);
    const isFull = count >= capacity;

    return `
      <div class="event-card">
        <div>
          <div class="event-card-title">${escapeHtml(event.name)}</div>
          ${isFull ? '<span class="event-status full">Full</span>' : '<span class="event-status available">Available</span>'}
        </div>

        <div class="event-card-meta">
          <div class="event-meta-item">📅 <strong>${UI.formatDate(event.date)}</strong></div>
          <div class="event-meta-item">📍 ${escapeHtml(event.venue)}</div>
        </div>

        <div class="capacity-section">
          <div class="capacity-label">Capacity</div>
          <div class="capacity-bar-wrap">
            <div
              class="capacity-bar-fill fill-${colorClass}"
              style="width: ${Math.min(pct, 100)}%"
            ></div>
          </div>
          <div class="capacity-text text-${colorClass}">
            ${count} / ${capacity} registered (${pct}%)
          </div>
        </div>

        <button
          class="btn btn-outline view-registrations-btn"
          data-event-id="${event._id}"
          data-event-name="${escapeHtml(event.name)}"
        >
          View Registrations
        </button>
      </div>
    `;
  },

  /**
   * Opens the slide-in panel showing all registrations for an event.
   */
  async openRegistrationsPanel(eventId, eventName) {
    document.getElementById('panel-event-title').textContent = eventName;
    document.getElementById('registrations-list').innerHTML = '<div class="loading">Loading registrations...</div>';
    document.getElementById('panel-event-meta').textContent = '';
    UI.show('registrations-panel');

    try {
      const data = await API.getEventRegistrations(eventId);
      const { event, registrations } = data;

      document.getElementById('panel-event-meta').textContent =
        `${UI.formatDate(event.date)} · ${event.venue} · Capacity: ${registrations.length} / ${event.capacity}`;

      if (registrations.length === 0) {
        document.getElementById('registrations-list').innerHTML =
          '<div class="empty-state"><p>No registrations yet for this event.</p></div>';
        return;
      }

      // Build a table of registered students
      const tableHTML = `
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Username</th>
              <th>Registered On</th>
            </tr>
          </thead>
          <tbody>
            ${registrations.map((reg, idx) => `
              <tr>
                <td>${idx + 1}</td>
                <td>${escapeHtml(reg.student.name)}</td>
                <td>${escapeHtml(reg.student.username)}</td>
                <td>${UI.formatDate(reg.createdAt)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;

      document.getElementById('registrations-list').innerHTML = tableHTML;

    } catch (error) {
      document.getElementById('registrations-list').innerHTML =
        `<div class="empty-state"><p>Error: ${error.message}</p></div>`;
    }
  },

  // ---- CREATE EVENT ----
  async handleCreateEvent() {
    UI.hideMsg('create-event-error');
    UI.hideMsg('create-event-success');

    const name     = document.getElementById('event-name').value.trim();
    const date     = document.getElementById('event-date').value;
    const venue    = document.getElementById('event-venue').value.trim();
    const capacity = document.getElementById('event-capacity').value;

    // Client-side validation before hitting the API
    if (!name || !date || !venue || !capacity) {
      UI.showError('create-event-error', 'All fields are required.');
      return;
    }

    // Prevent creating events in the past
    const today = new Date().toISOString().split('T')[0];

    if (date < today) {
        UI.showError('create-event-error', 'Event date cannot be in the past.');
        return;
    }

    //Prevent 0 or Negative number of seats
    if (parseInt(capacity) < 1) {
      UI.showError('create-event-error', 'Capacity must be at least 1.');
      return;
    }

    const btn = document.getElementById('create-event-btn');
    btn.disabled = true;
    btn.textContent = 'Creating...';

    try {
      await API.createEvent({ name, date, venue, capacity: parseInt(capacity) });

      UI.showSuccess('create-event-success', `Event "${name}" created successfully!`);
      document.getElementById('create-event-form').reset();

    } catch (error) {
      UI.showError('create-event-error', error.message || 'Failed to create event.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Create Event';
    }
  },

  // ====================================
  // STUDENT VIEWS
  // ====================================

  async loadStudentEvents() {
    const container = document.getElementById('student-events-list');
    container.innerHTML = '<div class="loading">Loading events...</div>';

    try {
      // Events come back sorted by date from the backend
      // Fetch events AND this student's registrations in parallel
      // Promise.allSettled means both run at the same time — faster than sequential
      // If the registrations fetch fails, we fall back to empty (no "Registered" badges shown)
      const [eventsResult, myRegsResult] = await Promise.allSettled([
        API.getEvents(),
        API.getMyRegistrations()
      ]);

      if (eventsResult.status === 'rejected') {
        throw eventsResult.reason;
      }

      const events = eventsResult.value;

      const myRegistrations = myRegsResult.status === 'fulfilled' ? myRegsResult.value : [];

      // Build a Set of event IDs the student is registered for
      // Set gives us O(1) lookup instead of O(n) array search
      const registeredEventIds = new Set(
        myRegistrations.map(r => r.event._id)
      );

      if (events.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No upcoming events.</p></div>';
        return;
      }

      container.innerHTML = events
        .map(event => this.renderStudentEventCard(event, registeredEventIds.has(event._id)))
        .join('');

      // Attach click handlers to all register buttons
      container.querySelectorAll('.register-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this.handleRegister(btn.dataset.eventId);
        });
      });

    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p>Error loading events: ${error.message}</p></div>`;
    }
  },

  /**
   * Renders a single event card for the student view.
   * Shows registration button or appropriate status.
   */
  renderStudentEventCard(event, isRegistered) {
    const count = event.registrationCount || 0;
    const capacity = event.capacity;
    const isFull = count >= capacity;
    const spotsLeft = capacity - count;

    // Determine button state
    let actionHTML;

    if (isRegistered) {
      // Already registered — show a disabled "Registered" badge
      actionHTML = `<button class="btn btn-outline" disabled>✓ Registered</button>`;
    } else if (isFull) {
      // Event is full — button must be disabled, event marked as Full (spec requirement)
      actionHTML = `<button class="btn btn-danger" disabled>Event Full</button>`;
    } else {
      // Available to register
      actionHTML = `
        <button
          class="btn btn-primary register-btn"
          data-event-id="${event._id}"
        >
          Register
        </button>
      `;
    }

    return `
      <div class="event-card">
        <div>
          <div class="event-card-title">${escapeHtml(event.name)}</div>
          ${isFull
            ? '<span class="event-status full">Full</span>'
            : `<span class="event-status available">${spotsLeft} spot${spotsLeft !== 1 ? 's' : ''} left</span>`
          }
        </div>

        <div class="event-card-meta">
          <div class="event-meta-item">📅 <strong>${UI.formatDate(event.date)}</strong></div>
          <div class="event-meta-item">📍 ${escapeHtml(event.venue)}</div>
          <div class="event-meta-item">👥 ${count} / ${capacity} registered</div>
        </div>

        ${actionHTML}
      </div>
    `;
  },

  // ---- REGISTER FOR EVENT ----
  async handleRegister(eventId) {
    // Find and disable the button immediately to prevent double-click
    const btn = document.querySelector(`.register-btn[data-event-id="${eventId}"]`);
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Registering...';
    }

    try {
      await API.registerForEvent(eventId);
      UI.toast('Successfully registered for event!', 'success');

      // Reload the events list to reflect the updated state
      // This also re-checks the student's registration status
      this.loadStudentEvents();

    } catch (error) {
      // Show a clear error toast (handles duplicate registration, full event, etc.)
      UI.toast(error.message || 'Registration failed.', 'error');

      // Re-enable the button if registration failed
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Register';
      }
    }
  },

  // ---- MY REGISTRATIONS ----
  async loadMyRegistrations() {
    const container = document.getElementById('my-registrations-list');
    container.innerHTML = '<div class="loading">Loading your registrations...</div>';

    try {
      const registrations = await API.getMyRegistrations();

      if (registrations.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>You haven\'t registered for any events yet. Go to "Browse Events" to get started.</p></div>';
        return;
      }

      container.innerHTML = registrations.map(reg => {
        const event = reg.event;
        return `
          <div class="event-card">
            <div class="event-card-title">${escapeHtml(event.name)}</div>

            <div class="event-card-meta">
              <div class="event-meta-item">📅 <strong>${UI.formatDate(event.date)}</strong></div>
              <div class="event-meta-item">📍 ${escapeHtml(event.venue)}</div>
            </div>

            <div class="event-meta-item" style="font-size:0.8rem; color: var(--color-text-muted)">
              Registered on: ${UI.formatDate(reg.createdAt)}
            </div>
          </div>
        `;
      }).join('');

    } catch (error) {
      container.innerHTML = `<div class="empty-state"><p>Error: ${error.message}</p></div>`;
    }
  }

};

// =============================================
// SECURITY HELPER
// escapeHtml prevents XSS attacks.
// If a user's name contained "<script>",
// this turns it into safe text so it displays
// as text rather than running as code.
// =============================================

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// =============================================
// ENTRY POINT
// This runs when the page finishes loading.
// DOMContentLoaded fires after HTML is parsed
// but before images load — perfect for JS init.
// =============================================

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});