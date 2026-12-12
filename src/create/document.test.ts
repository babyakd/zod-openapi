import { describe, expect, it } from 'vitest';
import * as z from 'zod/v4';

import {
  type ZodOpenApiObject,
  type ZodOpenApiResponseObject,
  createDocument,
} from './document.js';

describe('createDocument', () => {
  it('should render a document with paths, webhooks, and components', () => {
    const document = createDocument({
      info: {
        title: 'My API',
        version: '1.0.0',
      },
      openapi: '3.1.0',
      paths: {
        '/jobs': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
              },
            },
          },
        },
      },
      webhooks: {
        '/webhook': {
          post: {
            responses: {
              '200': {
                description: 'Webhook received',
              },
            },
          },
        },
      },
      components: {
        schemas: {
          MySchema: z.object({
            id: z.string(),
          }),
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "components": {
    "schemas": {
      "MySchema": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "type": "string",
          },
        },
        "required": [
          "id",
        ],
        "type": "object",
      },
    },
  },
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.1.0",
  "paths": {
    "/jobs": {
      "get": {
        "responses": {
          "200": {
            "description": "200 OK",
          },
        },
      },
    },
  },
  "webhooks": {
    "/webhook": {
      "post": {
        "responses": {
          "200": {
            "description": "Webhook received",
          },
        },
      },
    },
  },
}
`);
  });

  it('should render a path with parameters, request body, headers and responses', () => {
    const document = createDocument({
      info: {
        title: 'My API',
        version: '1.0.0',
      },
      openapi: '3.1.0',
      paths: {
        '/users/{id}': {
          get: {
            requestBody: {
              content: {
                'application/json': {
                  schema: z.object({
                    name: z.string(),
                  }),
                },
              },
            },
            requestParams: {
              cookie: z.object({
                sessionId: z.string(),
              }),
              header: z.object({
                Authorization: z.string(),
              }),
              path: z.object({
                id: z.string(),
              }),
              query: z.object({
                search: z.string().optional(),
              }),
            },
            responses: {
              '200': {
                description: 'User found',
                headers: z.object({
                  'X-RateLimit-Limit': z.string().optional(),
                }),
                content: {
                  'application/json': {
                    schema: z.object({
                      id: z.string(),
                      name: z.string(),
                    }),
                  },
                },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.1.0",
  "paths": {
    "/users/{id}": {
      "get": {
        "parameters": [
          {
            "in": "cookie",
            "name": "sessionId",
            "required": true,
            "schema": {
              "type": "string",
            },
          },
          {
            "in": "header",
            "name": "Authorization",
            "required": true,
            "schema": {
              "type": "string",
            },
          },
          {
            "in": "path",
            "name": "id",
            "required": true,
            "schema": {
              "type": "string",
            },
          },
          {
            "in": "query",
            "name": "search",
            "schema": {
              "type": "string",
            },
          },
        ],
        "requestBody": {
          "content": {
            "application/json": {
              "schema": {
                "properties": {
                  "name": {
                    "type": "string",
                  },
                },
                "required": [
                  "name",
                ],
                "type": "object",
              },
            },
          },
        },
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "additionalProperties": false,
                  "properties": {
                    "id": {
                      "type": "string",
                    },
                    "name": {
                      "type": "string",
                    },
                  },
                  "required": [
                    "id",
                    "name",
                  ],
                  "type": "object",
                },
              },
            },
            "description": "User found",
            "headers": {
              "X-RateLimit-Limit": {
                "schema": {
                  "type": "string",
                },
              },
            },
          },
        },
      },
    },
  },
}
`);
  });

  it('should render a document with registered components', () => {
    const document = createDocument({
      info: {
        title: 'My API',
        version: '1.0.0',
      },
      openapi: '3.1.0',
      paths: {
        '/users/{id}': {
          id: 'registeredPath',
          get: {
            requestBody: {
              id: 'registeredRequestBody',
              content: {
                'application/json': {
                  schema: z
                    .object({
                      name: z.string(),
                    })
                    .meta({ id: 'registeredRequestBodySchema' }),
                },
              },
            },
            requestParams: {
              cookie: z.object({
                sessionId: z
                  .string()
                  .meta({ param: { id: 'registeredCookie' } }),
              }),
              header: z.object({
                Authorization: z.string(),
              }),
              path: z.object({
                id: z.string(),
              }),
              query: z.object({
                search: z.string().optional(),
              }),
            },
            callbacks: {
              onData: {
                id: 'registeredCallback',
                '{$request.query.callbackUrl}/data': {
                  post: {
                    requestBody: {
                      content: {
                        'application/json': {
                          schema: z
                            .object({
                              data: z.string(),
                            })
                            .meta({
                              id: 'registeredCallbackRequestBodySchema',
                            }),
                        },
                      },
                    },
                    responses: {
                      '200': {
                        description: 'Callback received',
                      },
                    },
                  },
                },
              },
            },
            responses: {
              '200': {
                id: 'registeredResponse',
                description: 'User found',
                headers: z.object({
                  'X-RateLimit-Limit': z
                    .string()
                    .optional()
                    .meta({
                      header: { id: 'registeredHeader' },
                    }),
                }),
                content: {
                  'application/json': {
                    schema: z
                      .object({
                        id: z.string(),
                        name: z.string(),
                      })
                      .meta({
                        id: 'registeredResponseSchema',
                      }),
                  },
                },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "components": {
    "callbacks": {
      "registeredCallback": {
        "{$request.query.callbackUrl}/data": {
          "post": {
            "requestBody": {
              "content": {
                "application/json": {
                  "schema": {
                    "$ref": "#/components/schemas/registeredCallbackRequestBodySchema",
                  },
                },
              },
            },
            "responses": {
              "200": {
                "description": "Callback received",
              },
            },
          },
        },
      },
    },
    "headers": {
      "registeredHeader": {
        "schema": {
          "type": "string",
        },
      },
    },
    "parameters": {
      "registeredCookie": {
        "in": "cookie",
        "name": "sessionId",
        "required": true,
        "schema": {
          "type": "string",
        },
      },
    },
    "pathItems": {
      "registeredPath": {
        "get": {
          "callbacks": {
            "onData": {
              "$ref": "#/components/callbacks/registeredCallback",
            },
          },
          "parameters": [
            {
              "$ref": "#/components/parameters/registeredCookie",
            },
            {
              "in": "header",
              "name": "Authorization",
              "required": true,
              "schema": {
                "type": "string",
              },
            },
            {
              "in": "path",
              "name": "id",
              "required": true,
              "schema": {
                "type": "string",
              },
            },
            {
              "in": "query",
              "name": "search",
              "schema": {
                "type": "string",
              },
            },
          ],
          "requestBody": {
            "$ref": "#/components/requestBodies/registeredRequestBody",
          },
          "responses": {
            "200": {
              "$ref": "#/components/responses/registeredResponse",
            },
          },
        },
      },
    },
    "requestBodies": {
      "registeredRequestBody": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/registeredRequestBodySchema",
            },
          },
        },
      },
    },
    "responses": {
      "registeredResponse": {
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/registeredResponseSchema",
            },
          },
        },
        "description": "User found",
        "headers": {
          "X-RateLimit-Limit": {
            "$ref": "#/components/headers/registeredHeader",
          },
        },
      },
    },
    "schemas": {
      "registeredCallbackRequestBodySchema": {
        "properties": {
          "data": {
            "type": "string",
          },
        },
        "required": [
          "data",
        ],
        "type": "object",
      },
      "registeredRequestBodySchema": {
        "properties": {
          "name": {
            "type": "string",
          },
        },
        "required": [
          "name",
        ],
        "type": "object",
      },
      "registeredResponseSchema": {
        "additionalProperties": false,
        "properties": {
          "id": {
            "type": "string",
          },
          "name": {
            "type": "string",
          },
        },
        "required": [
          "id",
          "name",
        ],
        "type": "object",
      },
    },
  },
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.1.0",
  "paths": {
    "/users/{id}": {
      "$ref": "#/components/pathItems/registeredPath",
    },
  },
}
`);
  });

  it('keeps the manual Zod schema when a raw schema shares its id', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1' },
      openapi: '3.1.0',
      components: {
        schemas: {
          Alias: z.string().meta({ id: 'Taken' }),
          Taken: { type: 'boolean' },
        },
      },
    });

    expect(document.components?.schemas?.Taken).toEqual({ type: 'string' });
  });

  it('still detects duplicate ids across manual schemas with different unusedIO', () => {
    const first = z.string().meta({ id: 'Same' });
    const second = z.number().meta({ id: 'Same' });

    expect(() =>
      createDocument({
        info: { title: 'My API', version: '1' },
        openapi: '3.1.0',
        components: {
          schemas: {
            Input: z.object({ first }).meta({ id: 'Input', unusedIO: 'input' }),
            Output: z
              .object({ second })
              .meta({ id: 'Output', unusedIO: 'output' }),
          },
        },
      }),
    ).toThrow('Duplicate schema id "Same"');
  });

  it.each([
    { unusedIO: 'input', id: 'Union' },
    { unusedIO: 'output', id: 'Union' },
    { unusedIO: 'input', id: undefined },
  ] as const)(
    'only emits the nested $unusedIO schema for an unused union with id $id',
    ({ unusedIO, id }) => {
      const obj = z.object({ field: z.string() }).meta({ id: 'Obj', unusedIO });
      const union = z.union([obj]).meta({ ...(id && { id }), unusedIO });

      const document = createDocument({
        info: { title: 'My API', version: '1' },
        openapi: '3.1.0',
        components: { schemas: { Union: union } },
      });

      expect(document.components?.schemas).toEqual({
        Obj: {
          type: 'object',
          properties: { field: { type: 'string' } },
          required: ['field'],
          ...(unusedIO === 'output' && { additionalProperties: false }),
        },
        Union: { anyOf: [{ $ref: '#/components/schemas/Obj' }] },
      });
    },
  );

  it.each([
    { response: 'Obj', responseRef: 'ObjOutput', unionRef: 'Obj' },
    { response: 'Union', responseRef: 'Union', unionRef: 'ObjOutput' },
  ] as const)(
    'keeps output references when a response uses $response',
    ({ response, responseRef, unionRef }) => {
      const Obj = z
        .object({ field: z.string() })
        .meta({ id: 'Obj', unusedIO: 'input' });
      const Union = z.union([Obj]).meta({ id: 'Union', unusedIO: 'input' });

      const document = createDocument({
        info: { title: 'My API', version: '1' },
        openapi: '3.1.0',
        components: {
          schemas: { Union },
          responses: {
            OK: {
              description: 'OK',
              content: {
                'application/json': { schema: { Obj, Union }[response] },
              },
            },
          },
        },
      });

      expect(document.components?.schemas?.Union).toEqual({
        anyOf: [{ $ref: `#/components/schemas/${unionRef}` }],
      });
      expect(document.components?.responses?.OK).toMatchObject({
        content: {
          'application/json': {
            schema: { $ref: `#/components/schemas/${responseRef}` },
          },
        },
      });
      expect(document.components?.schemas?.ObjOutput).toMatchObject({
        additionalProperties: false,
      });
    },
  );

  it('keeps output schemas referenced by paths and component responses', () => {
    const Obj = z.object({ field: z.string() }).meta({ id: 'Obj' });
    const Named = z
      .object({ id: z.number() })
      .meta({ id: 'Named', outputId: 'View', unusedIO: 'input' });
    const Union = z.union([Obj, Named]).meta({ unusedIO: 'input' });
    const response = (id: string) => ({
      description: 'OK',
      content: {
        'application/json': { schema: { $ref: `#/components/schemas/${id}` } },
      },
    });
    const document = createDocument({
      info: { title: 'My API', version: '1' },
      openapi: '3.1.0',
      components: {
        schemas: { Union, Named },
        responses: { OK: response('View') },
      },
      paths: { '/': { get: { responses: { 200: response('ObjOutput') } } } },
    });

    const schemas = document.components?.schemas;
    expect(schemas?.ObjOutput).toMatchObject({ additionalProperties: false });
    expect(schemas?.View).toMatchObject({ additionalProperties: false });
    expect(schemas?.Obj).not.toHaveProperty('additionalProperties');
  });

  it('follows nested schema references but ignores examples and existing IDs', () => {
    const Obj = z.object({ field: z.string() }).meta({ id: 'Obj' });
    const Other = Obj.meta({ id: 'Other' });
    const Taken = Obj.meta({ id: 'Taken' });
    const Union = z.union([Obj, Other, Taken]).meta({ unusedIO: 'input' });
    const document = createDocument(
      {
        info: { title: 'My API', version: '1' },
        openapi: '3.1.0',
        components: {
          schemas: {
            Union,
            TakenView: z.string(),
            Alias: { $ref: '#/components/schemas/TakenView' },
            List: {
              type: 'array',
              items: { $ref: '#/components/schemas/ObjView' },
              example: [{ $ref: '#/components/schemas/OtherView' }],
            },
          },
        },
      },
      { outputIdSuffix: 'View' },
    );

    const schemas = document.components?.schemas;
    expect(schemas?.ObjView).toMatchObject({ additionalProperties: false });
    expect(schemas?.TakenView).toEqual({ type: 'string' });
    expect(schemas).not.toHaveProperty('OtherView');
  });

  it('keeps schemas referenced by raw headers and parameters', () => {
    const Obj = z.object({ field: z.string() }).meta({ id: 'Obj' });
    const Other = Obj.meta({ id: 'Other' });
    const Union = z.union([Obj, Other]).meta({ unusedIO: 'input' });
    const document = createDocument({
      info: { title: 'My API', version: '1' },
      openapi: '3.1.0',
      components: {
        schemas: { Union },
        headers: { X: { schema: { $ref: '#/components/schemas/ObjOutput' } } },
      },
      paths: {
        '/': {
          parameters: [
            {
              name: 'filter',
              in: 'query',
              content: {
                'application/json': {
                  schema: { $ref: '#/components/schemas/OtherOutput' },
                },
              },
            },
          ],
        },
      },
    });

    expect(document.components?.schemas).toHaveProperty('ObjOutput');
    expect(document.components?.schemas).toHaveProperty('OtherOutput');
  });

  it('should work allow manual ids', () => {
    const response: ZodOpenApiResponseObject = {
      description: '200 OK',
      content: {
        'application/json': {
          schema: z.object({ a: z.string() }),
        },
      },
      id: 'some-response',
    };

    const options: ZodOpenApiObject = {
      openapi: '3.1.0',
      info: {
        title: 'some title',
        version: '1.0.0',
      },
      paths: {
        '/some-path': {
          get: {
            summary: 'some summary',
            description: 'some description',
            responses: {
              '200': response,
            },
          },
        },
      },
      components: {
        responses: {
          'some-response': response,
        },
      },
    };

    const document = createDocument(options);

    expect(document).toMatchInlineSnapshot(`
      {
        "components": {
          "responses": {
            "some-response": {
              "content": {
                "application/json": {
                  "schema": {
                    "additionalProperties": false,
                    "properties": {
                      "a": {
                        "type": "string",
                      },
                    },
                    "required": [
                      "a",
                    ],
                    "type": "object",
                  },
                },
              },
              "description": "200 OK",
            },
          },
        },
        "info": {
          "title": "some title",
          "version": "1.0.0",
        },
        "openapi": "3.1.0",
        "paths": {
          "/some-path": {
            "get": {
              "description": "some description",
              "responses": {
                "200": {
                  "content": {
                    "application/json": {
                      "schema": {
                        "additionalProperties": false,
                        "properties": {
                          "a": {
                            "type": "string",
                          },
                        },
                        "required": [
                          "a",
                        ],
                        "type": "object",
                      },
                    },
                  },
                  "description": "200 OK",
                },
              },
              "summary": "some summary",
            },
          },
        },
      }
    `);
  });

  it('should resolve a Zod itemSchema in content', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1.0.0' },
      openapi: '3.2.0',
      paths: {
        '/items': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
                content: {
                  'application/json': {
                    itemSchema: z.object({ id: z.string(), name: z.string() }),
                  },
                },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.2.0",
  "paths": {
    "/items": {
      "get": {
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "itemSchema": {
                  "additionalProperties": false,
                  "properties": {
                    "id": {
                      "type": "string",
                    },
                    "name": {
                      "type": "string",
                    },
                  },
                  "required": [
                    "id",
                    "name",
                  ],
                  "type": "object",
                },
              },
            },
            "description": "200 OK",
          },
        },
      },
    },
  },
}
`);
  });

  it('should resolve Zod headers in encoding', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1.0.0' },
      openapi: '3.1.0',
      paths: {
        '/upload': {
          post: {
            requestBody: {
              content: {
                'multipart/form-data': {
                  schema: z.object({ file: z.string() }),
                  encoding: {
                    file: {
                      contentType: 'application/octet-stream',
                      headers: z.object({
                        'X-Upload-Token': z
                          .string()
                          .describe('Auth token for the upload'),
                      }),
                    },
                  },
                },
              },
            },
            responses: {
              '200': { description: 'Uploaded' },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.1.0",
  "paths": {
    "/upload": {
      "post": {
        "requestBody": {
          "content": {
            "multipart/form-data": {
              "encoding": {
                "file": {
                  "contentType": "application/octet-stream",
                  "headers": {
                    "X-Upload-Token": {
                      "description": "Auth token for the upload",
                      "required": true,
                      "schema": {
                        "description": "Auth token for the upload",
                        "type": "string",
                      },
                    },
                  },
                },
              },
              "schema": {
                "properties": {
                  "file": {
                    "type": "string",
                  },
                },
                "required": [
                  "file",
                ],
                "type": "object",
              },
            },
          },
        },
        "responses": {
          "200": {
            "description": "Uploaded",
          },
        },
      },
    },
  },
}
`);
  });

  it('should support the query HTTP method on path items', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1.0.0' },
      openapi: '3.2.0',
      paths: {
        '/search': {
          query: {
            responses: {
              '200': {
                description: 'Search results',
                content: {
                  'application/json': {
                    schema: z.object({ results: z.array(z.string()) }),
                  },
                },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.2.0",
  "paths": {
    "/search": {
      "query": {
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "additionalProperties": false,
                  "properties": {
                    "results": {
                      "items": {
                        "type": "string",
                      },
                      "type": "array",
                    },
                  },
                  "required": [
                    "results",
                  ],
                  "type": "object",
                },
              },
            },
            "description": "Search results",
          },
        },
      },
    },
  },
}
`);
  });

  it('should support additionalOperations on path items', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1.0.0' },
      openapi: '3.2.0',
      paths: {
        '/resources': {
          additionalOperations: {
            subscribe: {
              responses: {
                '200': { description: 'Subscribed' },
              },
            },
            unsubscribe: {
              responses: {
                '200': { description: 'Unsubscribed' },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.2.0",
  "paths": {
    "/resources": {
      "additionalOperations": {
        "subscribe": {
          "responses": {
            "200": {
              "description": "Subscribed",
            },
          },
        },
        "unsubscribe": {
          "responses": {
            "200": {
              "description": "Unsubscribed",
            },
          },
        },
      },
    },
  },
}
`);
  });

  it('should support OpenAPI 3.2.0', () => {
    const document = createDocument({
      info: { title: 'My API', version: '1.0.0' },
      openapi: '3.2.0',
      paths: {
        '/jobs': {
          get: {
            responses: {
              '200': {
                description: '200 OK',
                content: {
                  'application/json': {
                    schema: z.object({ id: z.string() }),
                  },
                },
              },
            },
          },
        },
      },
    });

    expect(document).toMatchInlineSnapshot(`
{
  "info": {
    "title": "My API",
    "version": "1.0.0",
  },
  "openapi": "3.2.0",
  "paths": {
    "/jobs": {
      "get": {
        "responses": {
          "200": {
            "content": {
              "application/json": {
                "schema": {
                  "additionalProperties": false,
                  "properties": {
                    "id": {
                      "type": "string",
                    },
                  },
                  "required": [
                    "id",
                  ],
                  "type": "object",
                },
              },
            },
            "description": "200 OK",
          },
        },
      },
    },
  },
}
`);
  });

  it('should support OpenAPI 3.0.0', () => {
    const result = createDocument({
      info: {
        title: 'My API',
        version: '1.0.0',
      },
      openapi: '3.0.0',
      paths: {
        '/jobs': {
          get: {
            responses: {
              '200': {
                content: {
                  'application/json': {
                    schema: z.object({
                      id: z.string().nullable(),
                      registered: z.string().meta({ id: 'manual-registered' }),
                    }),
                  },
                },
                description: '200 OK',
              },
            },
          },
        },
      },
    });

    expect(result).toMatchInlineSnapshot(`
      {
        "components": {
          "schemas": {
            "manual-registered": {
              "type": "string",
            },
          },
        },
        "info": {
          "title": "My API",
          "version": "1.0.0",
        },
        "openapi": "3.0.0",
        "paths": {
          "/jobs": {
            "get": {
              "responses": {
                "200": {
                  "content": {
                    "application/json": {
                      "schema": {
                        "additionalProperties": false,
                        "properties": {
                          "id": {
                            "nullable": true,
                            "type": "string",
                          },
                          "registered": {
                            "$ref": "#/components/schemas/manual-registered",
                          },
                        },
                        "required": [
                          "id",
                          "registered",
                        ],
                        "type": "object",
                      },
                    },
                  },
                  "description": "200 OK",
                },
              },
            },
          },
        },
      }
    `);
  });
});
