import { DEFAULT_REGION_STORE_POLICIES } from "../region-store-policies"

describe("DEFAULT_REGION_STORE_POLICIES", () => {
  const policies = DEFAULT_REGION_STORE_POLICIES

  const numericEntries = Object.entries(policies).filter(
    (entry): entry is [string, number] => typeof entry[1] === "number"
  )

  it.each(numericEntries)("%s is not negative", (_key, value) => {
    expect(value).toBeGreaterThanOrEqual(0)
  })

  it("keeps min/max ranges ordered", () => {
    expect(policies.handling_days_min).toBeLessThanOrEqual(
      policies.handling_days_max
    )
    expect(policies.transit_days_min).toBeLessThanOrEqual(
      policies.transit_days_max
    )
  })
})
