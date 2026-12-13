# AI Conversation: User Registration TDD

Tool: Copilot
Feature: User Registration
UseCase: Understanding the Edge Test Cases 

---

## User

I'm implementing user registration for my Event Ticket Booking System using TDD.

Help me identify the expected behaviours and edge cases for this feature.

Do not write implementation code. Help me understand what should be tested first.

# AI Assistant

The registration test file is empty, and the current app.js only defines a health route and a 404 handler. So there isn’t an existing registration contract to follow yet. The backend has Jest and Supertest available in package.json, which should suit API-level tests.

What to test first
Start with one successful registration—the basic behavior the feature exists to provide:

Given valid registration details for a new user, when they submit them, the API responds successfully and creates an account.

Before writing it, settle the endpoint, required fields, status code, response shape, and whether registration also returns a token. Assert observable outcomes: the response and that the user was persisted. Also verify the response does not expose the password or its stored hash.

Then add tests in this order
Required fields: missing or blank values are rejected; no account is created.
Invalid input: malformed email and passwords that violate the chosen policy are rejected.
Duplicate account: registering an email that already exists is rejected; no second account is created.
Password handling: the stored password is not plaintext. Test the behavior, not a particular hashing implementation.
Input edge cases: whitespace around fields, email casing, unexpected fields, and malformed or empty request bodies.
Persistence/error behavior: a storage failure returns an error response rather than appearing successful.
For each rejection, check both the response and the side effect: no user should be created.

Decide these behaviors before expanding the suite
Which fields are required, and what password rules apply?
Are emails trimmed and treated case-insensitively?
What status and message should a duplicate-email attempt receive?
Does registration require email verification, or is the account immediately usable?
Is a token issued on success?
Keep the first TDD cycle small: write the successful-registration test, run it to see it fail, then implement only enough to pass before moving to the next behavior.