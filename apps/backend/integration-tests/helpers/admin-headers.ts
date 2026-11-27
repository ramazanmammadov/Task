import { MedusaContainer } from "@medusajs/framework/types"
import { createApiKeysWorkflow } from "@medusajs/medusa/core-flows"

/**
 * Creates a secret API key and returns headers that authenticate requests as
 * an admin. The test runner empties the database after each test, so call this
 * in `beforeEach`.
 */
export const adminHeaders = async (container: MedusaContainer) => {
  const {
    result: [apiKey],
  } = await createApiKeysWorkflow(container).run({
    input: {
      api_keys: [
        {
          title: "integration-tests",
          type: "secret",
          created_by: "integration-tests",
        },
      ],
    },
  })

  const credentials = Buffer.from(`${apiKey.token}:`).toString("base64")

  return { Authorization: `Basic ${credentials}` }
}
