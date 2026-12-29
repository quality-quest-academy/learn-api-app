# Swagger/OpenAPI Documentation

This API now includes Swagger/OpenAPI documentation for easy exploration and testing of endpoints.

## Accessing Swagger UI

When the backend server is running, you can access the interactive Swagger UI at:

**http://localhost:5000/api-docs**

The same UI is also available at **http://localhost:5000/docs**.

## Features

- **Interactive API Documentation**: Browse all available endpoints with detailed descriptions
- **Try It Out**: Test API endpoints directly from the browser
- **Request/Response Schemas**: View expected request bodies and response formats
- **Parameter Documentation**: See required and optional parameters for each endpoint

## Available Endpoints

### Health Check
- **GET /** - Check if the API is running

### Users
- **GET /api/users** - Get all users
- **GET /api/user/{id}** - Get a user by ID
- **POST /api/users** - Create a new user
- **DELETE /api/users/{id}** - Delete a user (204 with an empty body; ID 1 is protected)

### Roles
- **GET /api/roles** - Get all roles
- **POST /api/roles** - Create a new role
- **DELETE /api/roles/{id}** - Delete a role by ID

### Products
- **GET /api/products** - Ten product summaries (IDs 1–10); optional `name` (case-insensitive substring match against the title) and inclusive `price_to` filters. Invalid `price_to` values return HTTP 400 with `{"message":"price_to must be a number"}`.
- **GET /api/products/{id}** - Full product details; IDs 1–3 retain the original lesson data
- **GET /api/training/http/error** - Isolated simulated 500 for training

## Using Swagger UI

1. Start the backend server: `npm start` (from the backend directory)
2. Open your browser to http://localhost:5000/api-docs
3. Click on any endpoint to expand its documentation
4. Click "Try it out" to test the endpoint
5. Fill in any required parameters or request body
6. Click "Execute" to send the request
7. View the response below

## OpenAPI Specification

The OpenAPI 3.0 specification is automatically generated from JSDoc comments in the code. To view the raw JSON specification, visit:

**http://localhost:5000/api-docs.json**

The raw document is also available at **http://localhost:5000/openapi.json**.

## Modifying Documentation

To update the API documentation, edit the JSDoc comments in `server.js` following the Swagger/OpenAPI specification format. The documentation will be automatically regenerated when the server restarts.
