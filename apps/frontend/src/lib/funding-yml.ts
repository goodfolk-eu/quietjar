export type FundingHost = "github" | "codefloe";

/** The value is quoted because YAML would read a handle like 2026 or null as something other than a string. */
export function fundingYml(host: FundingHost, page: { handle: string; url: string }): string {
  return host === "codefloe" ? `quietjar: "${page.handle}"` : `custom: "${page.url}"`;
}
