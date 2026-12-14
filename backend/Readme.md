## Authentication and Authorization

### Authenticated User Context

Sprintly uses custom JWT authentication to protect private API endpoints.

The `authenticateUser` middleware:

1. Extracts the access token from the Authorization header.
2. Verifies the JWT signature and expiration.
3. Retrieves the corresponding user from the database.
4. Validates the user's account status.
5. Populates `req.user`.
6. Passes control to the next middleware or controller.

### Authorization Header

```http
Authorization: Bearer <access_token>
```

### Authenticated User Structure

```js
req.user = {
    id: "user-uuid",
    name: "User Name",
    email: "user@example.com"
};
```

### Usage in Controllers

```js
const userId = req.user.id;
```

Controllers must use the authenticated user ID rather than trusting a user ID supplied in the request body.

### Protected Routes

```js
router.use(authenticateUser);
```

Project and Task routes require a valid access JWT.

### Role-Based Access Control

The `requireRole(...allowedRoles)` middleware factory provides the foundation for role-based authorization.

- Returns 401 if the authenticated user context is missing.
- Returns 403 if the user's role is missing, invalid or unauthorized.
- Allows the request to continue when the required role is present.

Trusted resource-specific role resolution and permission enforcement will be implemented in Day 6.

### Security Rules

- Never trust user identities or roles supplied by clients.
- Authentication must execute before authorization.
- Resource ownership must be validated separately.
- Authorization must deny access by default.
- Never expose passwords, password hashes or raw refresh tokens.