import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Project Management API",
      version: "1.0.0",
      description:
        "API completa para gestión de proyectos, tareas, equipos y usuarios",
      contact: {
        name: "API Support",
        email: "support@projectmanagement.com",
      },
    },
    servers: [
      {
        url: process.env.API_BASE_URL || "http://localhost:5000",
        description: "Servidor de desarrollo",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            userId: { type: "integer" },
            username: { type: "string" },
            email: { type: "string", format: "email" },
            profilePictureUrl: { type: "string", format: "uri" },
            cognitoId: { type: "string" },
            teamId: { type: "integer" },
            role: { type: "string", enum: ["user", "admin", "pm"] },
          },
        },
        Project: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
            description: { type: "string" },
            startDate: { type: "string", format: "date-time" },
            endDate: { type: "string", format: "date-time" },
          },
        },
        Task: {
          type: "object",
          properties: {
            id: { type: "integer" },
            title: { type: "string" },
            description: { type: "string" },
            status: {
              type: "string",
              enum: ["To Do", "Work In Progress", "Under Review", "Completed"],
            },
            priority: {
              type: "string",
              enum: ["Urgent", "High", "Medium", "Low", "Backlog"],
            },
            tags: { type: "string" },
            startDate: { type: "string", format: "date-time" },
            dueDate: { type: "string", format: "date-time" },
            points: { type: "integer" },
            projectId: { type: "integer" },
            authorUserId: { type: "integer" },
            assignedUserId: { type: "integer" },
          },
        },
        Team: {
          type: "object",
          properties: {
            id: { type: "integer" },
            teamName: { type: "string" },
            productOwnerUserId: { type: "integer" },
            projectManagerUserId: { type: "integer" },
          },
        },
        Comment: {
          type: "object",
          properties: {
            id: { type: "integer" },
            text: { type: "string" },
            taskId: { type: "integer" },
            userId: { type: "integer" },
          },
        },
        Attachment: {
          type: "object",
          properties: {
            id: { type: "integer" },
            fileURL: { type: "string", format: "uri" },
            fileName: { type: "string" },
            taskId: { type: "integer" },
            uploadedById: { type: "integer" },
          },
        },
        Error: {
          type: "object",
          properties: {
            message: { type: "string" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ["./src/routes/*.ts", "./src/controllers/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);

