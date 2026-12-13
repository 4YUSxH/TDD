# AI Conversation: User Registration TDD

Tool: ChatGPT
Feature: User Registration
Approach: Test-Driven Development (TDD)
UseCase: Gave taste cases and make it written them and finding edge cases 

---

## User

I've set up Jest and Supertest and I'm following the TDD approach for my MERN-based Event Ticket Booking Platform.

I've already created my registration test file with MongoDB connection setup, database cleanup, and a basic successful registration test.

Here's my current test file: should register a user with valid details, should save the registered user in database, should return user details in response, should not expose password in response, should store hashed password instead of plaintext, should create exactly one user, should reject registration without name || email || password, should reject registration with empty name || email || password || all empty fields

I want you to write the remaining test cases for user registration based on my existing setup.

Cover the important registration scenarios, including successful registration, required field validation, email validation, password validation, duplicate email handling, database persistence, password hashing, and response security.

My application also uses JWT authentication with HTTP-only cookies, so include the relevant token and cookie test cases.

Use my existing imports, endpoint, model and project structure. Keep the tests clean and organized using Jest and Supertest.

Don't write any implementation code. I only need the test cases because I'm following the Red-Green-Refactor cycle.

# AI Assistant

Since you've already written the successful registration, database persistence, response security, password hashing, and required-field validation tests, I'll avoid duplicating those.

Below are the remaining core test cases for your registration feature, using your existing Jest + Supertest setup.
Additional registration test cases
1. Email validation

describe("Email Validation", () => {

  test.each([
    "ayushexample.com",
    "ayush@",
    "@example.com",
    "ayush@example",
    "ayush @example.com",
    "ayush@@example.com"
  ])("should reject invalid email: %s", async (email) => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email,
        password: "password123"
      });

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should trim whitespace around email", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "  ayush@example.com  ",
        password: "password123"
      });

    expect(response.statusCode).toBe(201);

    const user = await userModel.findOne({
      email: "ayush@example.com"
    });

    expect(user).toBeTruthy();
  });

  test("should normalize email casing", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "AYUSH@EXAMPLE.COM",
        password: "password123"
      });

    expect(response.statusCode).toBe(201);

    const user = await userModel.findOne({
      email: "ayush@example.com"
    });

    expect(user).toBeTruthy();
  });

});



2. Password validation
Assumption: Your minimum password length is 8 characters.

describe("Password Validation", () => {

  test("should reject password shorter than 8 characters", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "pass123"
      });

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should accept password with exactly 8 characters", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "pass1234"
      });

    expect(response.statusCode).toBe(201);
  });

  test("should reject password containing only whitespace", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "        "
      });

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should accept password containing special characters", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "Pass@123!"
      });

    expect(response.statusCode).toBe(201);
  });

});



3. Duplicate email registration

describe("Duplicate Registration", () => {

  const userData = {
    name: "Ayush",
    email: "ayush@example.com",
    password: "password123"
  };

  beforeEach(async () => {
    await request(app)
      .post("/api/auth/register")
      .send(userData);
  });

  test("should reject registration with an existing email", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send(userData);

    expect(response.statusCode).toBe(409);
  });

  test("should not create duplicate user accounts", async () => {

    await request(app)
      .post("/api/auth/register")
      .send(userData);

    const count = await userModel.countDocuments({
      email: userData.email
    });

    expect(count).toBe(1);
  });

  test("should reject duplicate email with different casing", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Another User",
        email: "AYUSH@EXAMPLE.COM",
        password: "password456"
      });

    expect(response.statusCode).toBe(409);
  });

  test("should not modify existing user details on duplicate registration", async () => {

    await request(app)
      .post("/api/auth/register")
      .send({
        name: "Different Name",
        email: userData.email,
        password: "differentpassword"
      });

    const user = await userModel.findOne({
      email: userData.email
    });

    expect(user.name).toBe(userData.name);
  });

});



4. Request body validation

describe("Request Body Validation", () => {

  test("should reject empty request body", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({});

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should reject null field values", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: null,
        email: null,
        password: null
      });

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should reject non-string field values", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: 123,
        email: true,
        password: 12345678
      });

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

  test("should reject malformed JSON request body", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .set("Content-Type", "application/json")
      .send('{"name":');

    expect(response.statusCode).toBe(400);
    expect(await userModel.countDocuments()).toBe(0);
  });

});



5. JWT authentication and cookie validation
Assumption: Successful registration automatically logs in the user and stores the JWT in an HTTP-only cookie.

describe("JWT Authentication & Cookie", () => {

  test("should generate JWT after successful registration", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123"
      });

    expect(response.statusCode).toBe(201);
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  test("should save JWT in an HTTP-only cookie", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123"
      });

    const cookies = response.headers["set-cookie"];

    expect(cookies).toBeDefined();
    expect(cookies.some(cookie => /HttpOnly/i.test(cookie))).toBe(true);
  });

  test("should set SameSite cookie attribute", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "ayush@example.com",
        password: "password123"
      });

    const cookies = response.headers["set-cookie"];

    expect(cookies.some(cookie => /SameSite=/i.test(cookie))).toBe(true);
  });

  test("should not set authentication cookie for invalid registration", async () => {

    const response = await request(app)
      .post("/api/auth/register")
      .send({
        name: "Ayush",
        email: "invalid-email",
        password: "password123"
      });

    expect(response.statusCode).toBe(400);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

  test("should not set authentication cookie for duplicate registration", async () => {

    const userData = {
      name: "Ayush",
      email: "ayush@example.com",
      password: "password123"
    };

    await request(app)
      .post("/api/auth/register")
      .send(userData);

    const response = await request(app)
      .post("/api/auth/register")
      .send(userData);

    expect(response.statusCode).toBe(409);
    expect(response.headers["set-cookie"]).toBeUndefined();
  });

});




6. Final test coverage
Category	Test cases
Already implemented core tests	13
Email validation	8
Password validation	4
Duplicate registration	4
Request body validation	4
JWT and cookies	5
Total	38

The count assumes the 13 existing tests correspond to the successful registration and required-field scenarios you listed.

Important TDD note: These tests establish some additional requirements, such as email normalization and automatic login after registration. Only keep them if those are actual decisions in your application's registration contract. Also, cookie tests should inspect the actual cookie name and attributes configured by your application.

You now have the remaining core registration tests without repeating the tests you've already written.


# User

I've written the test cases, and all of them are passing now.

Can you review the test coverage and suggest some additional edge cases that I might have missed?

I'm specifically looking for secondary or less obvious edge cases, not more core registration requirements.

Consider unusual inputs, unexpected request data, email handling, password edge cases, JWT validation and cookie behaviour.

Please keep these additional suggestions separate from the core test cases so I can decide which ones are worth implementing.

# AI Assistant

Nice! Since your core registration tests are already passing, let's look beyond the normal registration flow.

These are secondary edge cases that can improve your test coverage. They aren't essential for completing registration, so you can prioritize them based on your assessment time.

I'll avoid repeating your existing tests.
1. Email handling edge cases
ID	Test case	Expected behaviour
EDGE-01	Register with email containing tabs or newline characters	Reject invalid email
EDGE-02	Register with email containing multiple consecutive dots	Reject invalid email
EDGE-03	Register with email containing leading/trailing special characters	Follow email validation policy
EDGE-04	Register with email containing Unicode characters	Handle according to supported email policy
EDGE-05	Register with very long email address	Reject if it exceeds configured maximum length
EDGE-06	Register with email containing uppercase domain	Normalize consistently
EDGE-07	Register with email containing URL-encoded characters	Validate decoded input correctly
2. Name field edge cases
ID	Test case	Expected behaviour
EDGE-08	Register with name containing only spaces	Reject
EDGE-09	Register with name containing numbers	Follow name validation policy
EDGE-10	Register with name containing special characters	Follow name validation policy
EDGE-11	Register with extremely long name	Reject if maximum length is exceeded
EDGE-12	Register with leading/trailing spaces in name	Trim whitespace if supported
EDGE-13	Register with Unicode name	Accept valid international names
3. Password edge cases
ID	Test case	Expected behaviour
EDGE-14	Register with extremely long password	Reject if maximum length is exceeded
EDGE-15	Register with password containing Unicode characters	Handle consistently
EDGE-16	Register with password containing newline characters	Follow password policy
EDGE-17	Register with password containing leading/trailing spaces	Preserve or normalize according to policy
EDGE-18	Register with password containing HTML tags	Treat as plain text
EDGE-19	Register with password containing SQL-like strings	Treat as plain text
One particularly useful test: very long passwords. Some hashing algorithms have input-length limitations, so make sure your password policy and hashing implementation agree.
4. Unexpected request data
ID	Test case	Expected behaviour
EDGE-20	Send an array instead of an object	Reject
EDGE-21	Send a string instead of an object	Reject
EDGE-22	Send additional unexpected fields	Ignore or reject based on API policy
EDGE-23	Send role: "admin" in registration body	Never grant admin privileges
EDGE-24	Send isVerified: true in registration body	Never allow self-verification
EDGE-25	Send MongoDB operator objects in email	Reject invalid input
EDGE-26	Send nested objects instead of name/email/password strings	Reject
EDGE-27	Send an excessively large request body	Reject with appropriate error
Worth prioritizing
EDGE-23 and EDGE-24 are especially useful for an event booking platform. A user should not be able to register themselves as an administrator or mark their account as verified.
5. Duplicate registration and database edge cases
ID	Test case	Expected behaviour
EDGE-28	Two registration requests arrive simultaneously with the same email	Only one account is created
EDGE-29	Register with email differing only by whitespace	Follow normalization policy
EDGE-30	Register after an existing user has been deleted	Registration succeeds
EDGE-31	Database unique index rejects duplicate email	API returns controlled conflict response
EDGE-32	Database connection is unavailable	API returns appropriate error
EDGE-33	Database operation times out	API does not report successful registration
6. JWT validation edge cases
ID	Test case	Expected behaviour
EDGE-34	JWT should contain the correct user ID	Matches registered user's ID
EDGE-35	JWT should not contain the user's password	Password absent
EDGE-36	JWT should have an expiration claim	exp exists
EDGE-37	JWT should have a valid signature	Verification succeeds
EDGE-38	JWT should not contain unnecessary sensitive user information	Only approved claims
EDGE-39	JWT should use the configured signing algorithm	Matches configuration
7. Cookie behaviour edge cases
ID	Test case	Expected behaviour
EDGE-40	Cookie should have the expected name	Matches application configuration
EDGE-41	Cookie should have Path /	Correct path
EDGE-42	Cookie should have an expiration	Matches token policy
EDGE-43	Cookie should have Secure enabled in production	Secure attribute exists
EDGE-44	Cookie should not have Secure disabled in production	Production security maintained
EDGE-45	Cookie should use the configured SameSite policy	Matches configuration
EDGE-46	JWT should not appear in response body when using cookie-only authentication	No exposed token
EDGE-47	Cookie should not be issued when registration fails	No authentication cookie
8. My recommended additional tests
You don't need to implement all 47. For your assessment, I'd prioritize these 12:
Additional test checklist
12 selected
[x] EDGE-08 – Name containing only whitespace
[x] EDGE-14 – Extremely long password
[x] EDGE-20 – Array instead of request object
[x] EDGE-23 – Prevent self-assigned admin role
[x] EDGE-24 – Prevent self-verification
[x] EDGE-25 – MongoDB operator injection attempt
[x] EDGE-27 – Excessively large request body
[x] EDGE-28 – Concurrent duplicate registration
[x] EDGE-31 – Database unique-index duplicate handling
[x] EDGE-34 – JWT contains correct user ID
[x] EDGE-36 – JWT expiration claim
[x] EDGE-43 – Secure cookie in production
Generate selected edge-case tests
9. One important TDD recommendation
Don't turn every possible edge case into a test just to increase the test count.

A good test suite should:
- Verify actual business requirements.
- Catch realistic security issues.
- Avoid testing implementation details.
- Avoid duplicate tests.
- Remain easy to maintain.
For example, testing whether users can inject role: "admin" is much more valuable than testing 15 different variations of an invalid email address.

My suggestion: Finish registration with a focused set of security-related edge cases, refactor, run your entire test suite, and commit. Then move to Login TDD.