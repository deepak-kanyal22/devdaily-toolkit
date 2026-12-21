import Ajv from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });
export function validateJsonSchema(jsonText, schemaText) {
  let data;
  let schema;
  try {
    data = JSON.parse(jsonText);
  } catch (error) {
    return { valid: false, errors: [{ path: '$', message: `Invalid JSON: ${error.message}` }] };
  }
  try {
    schema = JSON.parse(schemaText);
  } catch (error) {
    return {
      valid: false,
      errors: [{ path: '$schema', message: `Invalid schema JSON: ${error.message}` }],
    };
  }
  if (!schema || typeof schema !== 'object' || Array.isArray(schema))
    return {
      valid: false,
      errors: [{ path: '$schema', message: 'A JSON Schema must be an object.' }],
    };
  try {
    const validate = ajv.compile(schema);
    const valid = validate(data);
    return {
      valid,
      errors: (validate.errors || []).map((error) => {
        const basePath = error.instancePath || '';
        const missingPath =
          error.keyword === 'required'
            ? `/${String(error.params.missingProperty).replace(/~/g, '~0').replace(/\//g, '~1')}`
            : '';
        const additionalPath =
          error.keyword === 'additionalProperties'
            ? `/${String(error.params.additionalProperty).replace(/~/g, '~0').replace(/\//g, '~1')}`
            : '';
        return {
          path: `${basePath}${missingPath || additionalPath}` || '$',
          keyword: error.keyword,
          message: error.message || 'does not satisfy this schema',
          params: error.params,
        };
      }),
    };
  } catch (error) {
    return {
      valid: false,
      errors: [{ path: '$schema', message: `Unsupported or invalid schema: ${error.message}` }],
    };
  }
}
